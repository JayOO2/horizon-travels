import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { connectDb } from './config/db.js'
import { User } from './models/User.js'
import { InviteCode } from './models/InviteCode.js'
import { Ad } from './models/Ad.js'
import { Wallet } from './models/Wallet.js'
import { nextMemberId } from './models/Counter.js'

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/horizon_travels'

async function seed() {
  await connectDb(uri)

  const email = (process.env.SUPERADMIN_EMAIL || 'superadmin@horizontravels.lk').toLowerCase()
  const password = process.env.SUPERADMIN_PASSWORD || 'SuperAdmin@2026'

  let admin = await User.findOne({ email, role: 'admin' })
  if (!admin) {
    admin = await User.create({
      firstName: 'Super',
      lastName: 'Admin',
      email,
      phone: '',
      passwordHash: await bcrypt.hash(password, 10),
      role: 'admin',
      verifyStatus: 'verified',
      inviteCode: '',
    })
    console.log('Superadmin created:', email)
  } else {
    console.log('Superadmin already exists:', email)
  }

  const code = 'HORIZON-WORK-2026'
  let invite = await InviteCode.findOne({ code })
  if (!invite) {
    invite = await InviteCode.create({
      code,
      label: 'Default agent',
      active: true,
      usedCount: 0,
    })
    console.log('Invite code created:', code)
  }

  let demo = await User.findOne({ email: 'member@demo.local' })
  if (!demo) {
    const memberId = await nextMemberId()
    demo = await User.create({
      firstName: 'Demo',
      lastName: 'Member',
      email: 'member@demo.local',
      phone: '+94 77 000 0000',
      passwordHash: await bcrypt.hash('member123', 10),
      role: 'customer',
      memberId,
      inviteCode: code,
      verifyStatus: 'verified',
      verifiedAt: new Date(),
    })
    await Wallet.create({ userId: demo._id, balance: 0, currency: 'LKR', ledger: [] })
    console.log('Demo member: member@demo.local / member123 · ID', memberId)
  } else if (!demo.memberId) {
    demo.memberId = await nextMemberId()
    await demo.save()
    console.log('Demo memberId assigned:', demo.memberId)
  }

  // Backfill memberId for any customer missing it
  const missing = await User.find({ role: 'customer', $or: [{ memberId: null }, { memberId: '' }, { memberId: { $exists: false } }] })
  for (const u of missing) {
    u.memberId = await nextMemberId()
    await u.save()
    console.log('Assigned memberId', u.memberId, '→', u.email)
  }

  const adCount = await Ad.countDocuments()
  if (adCount === 0) {
    await Ad.insertMany([
      {
        title: 'Early Bird Island Tour',
        discountLabel: 'Save 12%',
        priceFrom: 340000,
        priceUnit: 'per_day',
        summary: 'Book 60 days ahead on Classic Ceylon Circuit.',
        description: 'Plan early and save on cultural + beach circuit.',
        location: 'Sigiriya Rock Fortress, Sri Lanka',
        image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80',
        images: [
          'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80',
        ],
        isActive: true,
      },
      {
        title: 'Wellness Week',
        discountLabel: 'Special',
        priceFrom: 295000,
        priceUnit: 'per_room',
        summary: 'Ayurveda-inspired stays with yoga sessions.',
        description: 'Spa, yoga and nature stays across the island.',
        location: 'Bentota, Sri Lanka',
        image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80',
        images: [
          'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80',
        ],
        isActive: true,
      },
      {
        title: 'Yala Safari Special',
        discountLabel: 'Weekend deal',
        priceFrom: 125000,
        priceUnit: 'per_day',
        summary: 'Guided safari + lodge package.',
        description: 'Two game drives and lodge stay near the park.',
        location: 'Yala National Park, Sri Lanka',
        image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80',
        images: [
          'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80',
        ],
        isActive: true,
      },
    ])
    console.log('Sample ads seeded')
  }

  // Backfill location for ads missing it
  await Ad.updateMany(
    { $or: [{ location: null }, { location: '' }, { location: { $exists: false } }] },
    [{ $set: { location: { $concat: ['$title', ', Sri Lanka'] } } }]
  ).catch(async () => {
    const noLoc = await Ad.find({
      $or: [{ location: null }, { location: '' }, { location: { $exists: false } }],
    })
    for (const a of noLoc) {
      a.location = `${a.title}, Sri Lanka`
      await a.save()
    }
  })

  console.log('Seed complete.')
  console.log('---')
  console.log('Super Admin:', email, '/', password)
  console.log('Agent invite code:', code)
  console.log('Demo member: member@demo.local / member123')
  process.exit(0)
}

seed().catch((e) => {
  console.error(e)
  process.exit(1)
})
