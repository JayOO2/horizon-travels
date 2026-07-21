import { Router } from 'express'
import { Ad } from '../models/Ad.js'
import { Order } from '../models/Order.js'
import { Wallet } from '../models/Wallet.js'
import { Withdrawal } from '../models/Withdrawal.js'
import { BankDetails } from '../models/BankDetails.js'
import { requireAuth, requireSuperAdmin } from '../middleware/auth.js'

const router = Router()
const COMMISSION_RATE = 0.01

async function getOrCreateWallet(userId) {
  let w = await Wallet.findOne({ userId })
  if (!w) w = await Wallet.create({ userId, balance: 0, currency: 'LKR', ledger: [] })
  return w
}

router.use(requireAuth)

router.get('/me', async (req, res) => {
  const w = await getOrCreateWallet(req.user._id)
  const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50)
  const withdrawals = await Withdrawal.find({ userId: req.user._id }).sort({ createdAt: -1 })
  const bank = await BankDetails.findOne({ userId: req.user._id })

  res.json({
    balance: w.balance,
    currency: w.currency || 'LKR',
    ledger: w.ledger.slice(0, 100),
    orders: orders.map((o) => ({
      id: o._id.toString(),
      adId: o.adId.toString(),
      adTitle: o.adTitle,
      orderValue: o.orderValue,
      commission: o.commission,
      commissionRate: o.commissionRate,
      status: o.status,
      createdAt: o.createdAt,
    })),
    withdrawals,
    bankDetails: bank || null,
    commissionRate: COMMISSION_RATE,
  })
})

router.put('/bank-details', async (req, res) => {
  const data = {
    accountHolderName: req.body.accountHolderName || '',
    bankName: req.body.bankName || '',
    branchName: req.body.branchName || '',
    accountNumber: req.body.accountNumber || '',
    accountType: req.body.accountType === 'current' ? 'current' : 'savings',
    nic: req.body.nic || '',
    email: req.body.email || '',
  }
  const bank = await BankDetails.findOneAndUpdate(
    { userId: req.user._id },
    { userId: req.user._id, ...data },
    { upsert: true, new: true }
  )
  res.json({ bankDetails: bank })
})

// Place ad order → 1% commission LKR
router.post('/orders', async (req, res) => {
  try {
    const ad = await Ad.findById(req.body.adId)
    if (!ad || !ad.isActive) return res.status(404).json({ error: 'Ad not found' })

    const orderValue = Number(ad.priceFrom)
    const commission = Math.round(orderValue * COMMISSION_RATE * 100) / 100

    const order = await Order.create({
      userId: req.user._id,
      adId: ad._id,
      adTitle: ad.title,
      orderValue,
      commission,
      commissionRate: COMMISSION_RATE,
      status: 'completed',
    })

    const w = await getOrCreateWallet(req.user._id)
    w.balance = Math.round((w.balance + commission) * 100) / 100
    w.ledger.unshift({
      type: 'commission',
      amount: commission,
      balanceAfter: w.balance,
      note: `1% commission on ad order "${ad.title}" (value LKR ${orderValue})`,
      orderId: order._id.toString(),
      adId: ad._id.toString(),
      createdAt: new Date(),
    })
    await w.save()

    res.status(201).json({
      order: {
        id: order._id.toString(),
        adId: ad._id.toString(),
        adTitle: ad.title,
        orderValue,
        commission,
        commissionRate: COMMISSION_RATE,
        status: order.status,
        createdAt: order.createdAt,
      },
      commission,
      balance: w.balance,
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Order failed' })
  }
})

router.post('/withdraw', async (req, res) => {
  try {
    const amount = Number(req.body.amount)
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' })

    const bank = await BankDetails.findOne({ userId: req.user._id })
    if (
      !bank?.accountHolderName ||
      !bank?.bankName ||
      !bank?.branchName ||
      !bank?.accountNumber ||
      !bank?.nic
    ) {
      return res.status(400).json({ error: 'Please complete Sri Lanka bank details first' })
    }

    const w = await getOrCreateWallet(req.user._id)
    if (amount > w.balance) return res.status(400).json({ error: 'Insufficient balance' })

    w.balance = Math.round((w.balance - amount) * 100) / 100
    w.ledger.unshift({
      type: 'withdrawal_hold',
      amount: -amount,
      balanceAfter: w.balance,
      note: req.body.note || 'Withdrawal request hold',
      createdAt: new Date(),
    })
    await w.save()

    const wd = await Withdrawal.create({
      userId: req.user._id,
      amount,
      currency: 'LKR',
      note: req.body.note || '',
      status: 'pending',
      bankSnapshot: {
        accountHolderName: bank.accountHolderName,
        bankName: bank.bankName,
        branchName: bank.branchName,
        accountNumber: bank.accountNumber,
        accountType: bank.accountType,
        nic: bank.nic,
        email: bank.email,
      },
    })

    res.status(201).json({ withdrawal: wd, balance: w.balance })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Withdraw failed' })
  }
})

// Admin: all withdrawals
router.get('/admin/withdrawals', requireSuperAdmin, async (_req, res) => {
  const list = await Withdrawal.find()
    .sort({ createdAt: -1 })
    .populate('userId', 'firstName lastName email')
  res.json({
    withdrawals: list.map((w) => ({
      id: w._id.toString(),
      memberId: w.userId?._id?.toString() || w.userId?.toString(),
      memberEmail: w.userId?.email,
      memberName: w.userId
        ? `${w.userId.firstName} ${w.userId.lastName}`
        : '',
      amount: w.amount,
      currency: w.currency,
      note: w.note,
      status: w.status,
      bankSnapshot: w.bankSnapshot,
      createdAt: w.createdAt,
      processedAt: w.processedAt,
      adminNote: w.adminNote,
    })),
  })
})

router.patch('/admin/withdrawals/:id', requireSuperAdmin, async (req, res) => {
  const wd = await Withdrawal.findById(req.params.id)
  if (!wd) return res.status(404).json({ error: 'Not found' })

  const status = req.body.status
  if (!['pending', 'processing', 'paid', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' })
  }

  if (
    (wd.status === 'pending' || wd.status === 'processing') &&
    status === 'rejected'
  ) {
    const w = await getOrCreateWallet(wd.userId)
    w.balance = Math.round((w.balance + wd.amount) * 100) / 100
    w.ledger.unshift({
      type: 'withdrawal_refund',
      amount: wd.amount,
      balanceAfter: w.balance,
      note: req.body.adminNote || 'Withdrawal rejected — funds returned',
      createdAt: new Date(),
    })
    await w.save()
  }

  wd.status = status
  wd.adminNote = req.body.adminNote
  wd.processedAt = new Date()
  await wd.save()
  res.json({ withdrawal: wd })
})

export default router
