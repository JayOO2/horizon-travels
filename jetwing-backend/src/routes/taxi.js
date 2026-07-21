import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { TaxiBooking } from '../models/TaxiBooking.js'
import { User } from '../models/User.js'
import { requireAuth, requireSuperAdmin } from '../middleware/auth.js'

const router = Router()

export const VEHICLE_RATES = {
  car: { label: 'Car (1–3 pax)', base: 2500, perKm: 150 },
  van: { label: 'Van (4–7 pax)', base: 4500, perKm: 220 },
  suv: { label: 'SUV (1–5 pax)', base: 5500, perKm: 250 },
  luxury: { label: 'Luxury car', base: 8000, perKm: 350 },
}

/** Simple fare estimate (LKR) — base + distance estimate */
function estimateFare(vehicleType, distanceKm = 25) {
  const r = VEHICLE_RATES[vehicleType] || VEHICLE_RATES.car
  const km = Math.max(5, Number(distanceKm) || 25)
  return Math.round(r.base + km * r.perKm)
}

async function nextBookingRef() {
  const n = Date.now().toString(36).toUpperCase().slice(-6)
  return `TXI-${n}`
}

async function optionalUser(req) {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return null
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    return await User.findById(payload.id)
  } catch {
    return null
  }
}

router.get('/vehicles', (_req, res) => {
  res.json({
    vehicles: Object.entries(VEHICLE_RATES).map(([id, v]) => ({
      id,
      label: v.label,
      baseLkr: v.base,
      perKmLkr: v.perKm,
      sample25km: estimateFare(id, 25),
    })),
    currency: 'LKR',
  })
})

router.post('/estimate', (req, res) => {
  const vehicleType = req.body.vehicleType || 'car'
  const distanceKm = Number(req.body.distanceKm) || 25
  res.json({
    vehicleType,
    distanceKm,
    estimatedFareLkr: estimateFare(vehicleType, distanceKm),
    currency: 'LKR',
  })
})

// Create booking (guest or logged-in member)
router.post('/book', async (req, res) => {
  try {
    const {
      passengerName,
      phone,
      email,
      pickup,
      dropoff,
      tripDate,
      tripTime,
      vehicleType,
      passengers,
      notes,
      distanceKm,
      pickupLat,
      pickupLng,
    } = req.body

    if (!passengerName?.trim() || !phone?.trim() || !pickup?.trim() || !dropoff?.trim()) {
      return res.status(400).json({ error: 'Name, phone, pickup and drop-off are required' })
    }
    if (!tripDate || !tripTime) {
      return res.status(400).json({ error: 'Trip date and time are required' })
    }

    const type = VEHICLE_RATES[vehicleType] ? vehicleType : 'car'
    const user = await optionalUser(req)
    const estimatedFareLkr = estimateFare(type, distanceKm)

    const booking = await TaxiBooking.create({
      bookingRef: await nextBookingRef(),
      userId: user?._id || null,
      memberId: user?.memberId || '',
      passengerName: passengerName.trim(),
      phone: phone.trim(),
      email: (email || user?.email || '').trim(),
      pickup: pickup.trim(),
      dropoff: dropoff.trim(),
      pickupLat: pickupLat != null ? Number(pickupLat) : null,
      pickupLng: pickupLng != null ? Number(pickupLng) : null,
      tripDate,
      tripTime,
      vehicleType: type,
      passengers: Math.min(14, Math.max(1, Number(passengers) || 1)),
      estimatedFareLkr,
      notes: (notes || '').trim(),
      status: 'pending',
    })

    res.status(201).json({
      booking: mapBooking(booking),
      message: 'Taxi booking received. We will confirm shortly.',
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Booking failed' })
  }
})

// My bookings (member)
router.get('/my', requireAuth, async (req, res) => {
  const list = await TaxiBooking.find({ userId: req.user._id }).sort({ createdAt: -1 })
  res.json({ bookings: list.map(mapBooking) })
})

// Admin all
router.get('/admin', requireAuth, requireSuperAdmin, async (req, res) => {
  const status = req.query.status
  const q = status ? { status } : {}
  const list = await TaxiBooking.find(q).sort({ createdAt: -1 }).limit(200)
  res.json({ bookings: list.map(mapBooking) })
})

router.patch('/admin/:id', requireAuth, requireSuperAdmin, async (req, res) => {
  const b = await TaxiBooking.findById(req.params.id)
  if (!b) return res.status(404).json({ error: 'Not found' })
  const allowed = ['pending', 'confirmed', 'assigned', 'completed', 'cancelled']
  if (req.body.status && allowed.includes(req.body.status)) b.status = req.body.status
  if (req.body.adminNote !== undefined) b.adminNote = req.body.adminNote
  if (req.body.estimatedFareLkr != null) b.estimatedFareLkr = Number(req.body.estimatedFareLkr)
  await b.save()
  res.json({ booking: mapBooking(b) })
})

function mapBooking(b) {
  return {
    id: b._id.toString(),
    bookingRef: b.bookingRef,
    userId: b.userId?.toString() || null,
    memberId: b.memberId || '',
    passengerName: b.passengerName,
    phone: b.phone,
    email: b.email,
    pickup: b.pickup,
    dropoff: b.dropoff,
    pickupLat: b.pickupLat,
    pickupLng: b.pickupLng,
    tripDate: b.tripDate,
    tripTime: b.tripTime,
    vehicleType: b.vehicleType,
    vehicleLabel: VEHICLE_RATES[b.vehicleType]?.label || b.vehicleType,
    passengers: b.passengers,
    estimatedFareLkr: b.estimatedFareLkr,
    notes: b.notes,
    status: b.status,
    adminNote: b.adminNote,
    createdAt: b.createdAt,
  }
}

export default router
