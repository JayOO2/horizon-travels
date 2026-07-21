import { Router } from 'express'
import { User } from '../models/User.js'
import { InviteCode } from '../models/InviteCode.js'
import { requireAuth, requireSuperAdmin, publicUser } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireSuperAdmin)

router.get('/', async (_req, res) => {
  const members = await User.find({ role: 'customer' }).sort({ createdAt: -1 }).lean()
  res.json({
    members: members.map((m) => ({
      id: m._id.toString(),
      memberId: m.memberId || null,
      firstName: m.firstName,
      lastName: m.lastName,
      email: m.email,
      phone: m.phone,
      inviteCode: m.inviteCode,
      verifyStatus: m.verifyStatus,
      verifiedAt: m.verifiedAt,
      rejectReason: m.rejectReason,
      createdAt: m.createdAt,
    })),
  })
})

// Lookup by public Member ID (HTM-000001)
router.get('/by-member-id/:memberId', async (req, res) => {
  const memberId = String(req.params.memberId || '')
    .trim()
    .toUpperCase()
  const m = await User.findOne({ memberId, role: 'customer' }).lean()
  if (!m) return res.status(404).json({ error: 'Member not found' })
  res.json({
    member: {
      id: m._id.toString(),
      memberId: m.memberId,
      firstName: m.firstName,
      lastName: m.lastName,
      email: m.email,
      phone: m.phone,
      inviteCode: m.inviteCode,
      verifyStatus: m.verifyStatus,
      createdAt: m.createdAt,
    },
  })
})

router.post('/:id/verify', async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'customer' })
  if (!user) return res.status(404).json({ error: 'Member not found' })
  user.verifyStatus = 'verified'
  user.verifiedAt = new Date()
  user.verifiedBy = req.user._id.toString()
  user.rejectReason = undefined
  await user.save()
  res.json({ user: publicUser(user) })
})

router.post('/:id/reject', async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'customer' })
  if (!user) return res.status(404).json({ error: 'Member not found' })
  user.verifyStatus = 'rejected'
  user.rejectReason = req.body?.reason || 'Not approved'
  user.verifiedAt = new Date()
  user.verifiedBy = req.user._id.toString()
  await user.save()
  res.json({ user: publicUser(user) })
})

router.post('/:id/revoke', async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'customer' })
  if (!user) return res.status(404).json({ error: 'Member not found' })
  user.verifyStatus = 'pending'
  user.verifiedAt = undefined
  user.verifiedBy = undefined
  await user.save()
  res.json({ user: publicUser(user) })
})

// Agent invite codes
router.get('/invite-codes/list', async (_req, res) => {
  const codes = await InviteCode.find().sort({ createdAt: -1 }).lean()
  res.json({
    codes: codes.map((c) => ({
      code: c.code,
      label: c.label,
      active: c.active,
      usedCount: c.usedCount,
      createdAt: c.createdAt,
    })),
  })
})

router.post('/invite-codes', async (req, res) => {
  const code = String(req.body?.code || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
  if (!code) return res.status(400).json({ error: 'Code required' })
  const exists = await InviteCode.findOne({ code })
  if (exists) return res.status(400).json({ error: 'Code already exists' })
  const row = await InviteCode.create({
    code,
    label: req.body?.label || code,
    active: true,
    usedCount: 0,
  })
  res.status(201).json({ code: row })
})

router.patch('/invite-codes/:code', async (req, res) => {
  const code = String(req.params.code).toUpperCase()
  const row = await InviteCode.findOne({ code })
  if (!row) return res.status(404).json({ error: 'Not found' })
  if (typeof req.body?.active === 'boolean') row.active = req.body.active
  if (req.body?.label) row.label = req.body.label
  await row.save()
  res.json({ code: row })
})

export default router
