import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { InviteCode } from '../models/InviteCode.js'
import { Wallet } from '../models/Wallet.js'
import { nextMemberId } from '../models/Counter.js'
import { publicUser, requireAuth, signToken } from '../middleware/auth.js'

const router = Router()

function isStrongPassword(password) {
  if (!password || password.length < 6) return false
  return /[A-Za-z]/.test(password) && /[0-9]/.test(password)
}

function normalizeCode(code) {
  return String(code || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
}

// Member register — agent invite code required; pending until admin verifies
router.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, inviteCode } = req.body
    if (!firstName || !lastName || !email || !password || !inviteCode) {
      return res.status(400).json({ error: 'Missing required fields' })
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        error: 'Password must be at least 6 characters and include letters and numbers',
      })
    }

    const code = normalizeCode(inviteCode)
    const invite = await InviteCode.findOne({ code, active: true })
    if (!invite) {
      return res.status(400).json({
        error: 'Invalid or inactive agent invite code. Ask your agent for a valid code.',
      })
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() })
    if (exists) {
      return res.status(400).json({ error: 'Email already registered' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const memberId = await nextMemberId()
    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      phone: (phone || '').trim(),
      passwordHash,
      role: 'customer',
      memberId,
      inviteCode: code,
      verifyStatus: 'pending',
    })

    invite.usedCount = (invite.usedCount || 0) + 1
    await invite.save()

    await Wallet.create({ userId: user._id, balance: 0, currency: 'LKR', ledger: [] })

    return res.status(201).json({
      message: 'pending_verification',
      memberId: user.memberId,
      mongoId: user._id.toString(),
    })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Registration failed' })
  }
})

// Member login — verified only
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email: String(email || '').toLowerCase().trim() })
    if (!user || user.role !== 'customer') {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const ok = await bcrypt.compare(password || '', user.passwordHash)
    if (!ok) return res.status(401).json({ error: 'Invalid email or password' })

    if (user.verifyStatus === 'pending') {
      return res.status(403).json({
        error: 'Account pending Super Admin verification. You cannot login yet.',
      })
    }
    if (user.verifyStatus === 'rejected') {
      return res.status(403).json({
        error: user.rejectReason || 'Account rejected by admin.',
      })
    }
    if (user.verifyStatus !== 'verified') {
      return res.status(403).json({ error: 'Account not approved for login' })
    }

    const token = signToken(user)
    return res.json({
      message: 'ok',
      token,
      user: publicUser(user),
    })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Login failed' })
  }
})

// Super admin login
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({
      email: String(email || '').toLowerCase().trim(),
      role: 'admin',
    })
    if (!user) return res.status(401).json({ error: 'Invalid superadmin credentials' })

    const ok = await bcrypt.compare(password || '', user.passwordHash)
    if (!ok) return res.status(401).json({ error: 'Invalid superadmin credentials' })

    const token = signToken(user)
    return res.json({
      message: 'ok',
      token,
      user: publicUser(user),
    })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Admin login failed' })
  }
})

router.get('/me', requireAuth, async (req, res) => {
  return res.json({ user: publicUser(req.user) })
})

export default router
