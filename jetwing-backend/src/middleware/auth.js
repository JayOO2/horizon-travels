import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

export function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return res.status(401).json({ error: 'Unauthorized' })

    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.id)
    if (!user) return res.status(401).json({ error: 'Unauthorized' })

    if (user.role === 'customer' && user.verifyStatus !== 'verified') {
      return res.status(403).json({ error: 'Account not verified' })
    }

    req.user = user
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

export function requireSuperAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Super Admin only' })
  }
  next()
}

export function publicUser(user) {
  return {
    id: user._id.toString(),
    memberId: user.memberId || null,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    verifyStatus: user.verifyStatus,
    inviteCode: user.inviteCode,
  }
}
