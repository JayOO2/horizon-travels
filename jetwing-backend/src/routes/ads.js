import { Router } from 'express'
import { Ad } from '../models/Ad.js'
import { Rating } from '../models/Rating.js'
import { requireAuth, requireSuperAdmin } from '../middleware/auth.js'

const router = Router()

function mapAd(a) {
  const images = (a.images || []).slice(0, 8)
  return {
    _id: a._id.toString(),
    title: a.title,
    discountLabel: a.discountLabel,
    priceFrom: a.priceFrom,
    priceUnit: a.priceUnit,
    summary: a.summary,
    description: a.description,
    body: a.description,
    location: a.location || '',
    image: a.image || images[0] || '',
    images,
    isActive: a.isActive,
    createdAt: a.createdAt,
  }
}

// Public list of active ads (members still need auth on frontend)
router.get('/', async (_req, res) => {
  const ads = await Ad.find({ isActive: true }).sort({ createdAt: -1 })
  res.json({ offers: ads.map(mapAd), ads: ads.map(mapAd) })
})

router.get('/all', requireAuth, requireSuperAdmin, async (_req, res) => {
  const ads = await Ad.find().sort({ createdAt: -1 })
  res.json({ offers: ads.map(mapAd) })
})

router.post('/', requireAuth, requireSuperAdmin, async (req, res) => {
  const images = Array.isArray(req.body.images) ? req.body.images.slice(0, 8) : []
  const ad = await Ad.create({
    title: req.body.title,
    discountLabel: req.body.discountLabel || 'Offer',
    priceFrom: Number(req.body.priceFrom) || 0,
    priceUnit: req.body.priceUnit === 'per_room' ? 'per_room' : 'per_day',
    summary: req.body.summary || '',
    description: req.body.description || '',
    location: req.body.location || '',
    images,
    image: req.body.image || images[0] || '',
    isActive: req.body.isActive !== false,
  })
  res.status(201).json({ offer: mapAd(ad) })
})

router.put('/:id', requireAuth, requireSuperAdmin, async (req, res) => {
  const ad = await Ad.findById(req.params.id)
  if (!ad) return res.status(404).json({ error: 'Not found' })
  const images = Array.isArray(req.body.images) ? req.body.images.slice(0, 8) : ad.images
  ad.title = req.body.title ?? ad.title
  ad.discountLabel = req.body.discountLabel ?? ad.discountLabel
  ad.priceFrom = req.body.priceFrom != null ? Number(req.body.priceFrom) : ad.priceFrom
  ad.priceUnit = req.body.priceUnit === 'per_room' ? 'per_room' : ad.priceUnit
  ad.summary = req.body.summary ?? ad.summary
  ad.description = req.body.description ?? ad.description
  if (req.body.location !== undefined) ad.location = req.body.location
  ad.images = images
  ad.image = req.body.image || images[0] || ad.image
  if (typeof req.body.isActive === 'boolean') ad.isActive = req.body.isActive
  await ad.save()
  res.json({ offer: mapAd(ad) })
})

router.delete('/:id', requireAuth, requireSuperAdmin, async (req, res) => {
  await Ad.findByIdAndDelete(req.params.id)
  res.json({ ok: true })
})

// Ratings
router.get('/:id/ratings', async (req, res) => {
  const ratings = await Rating.find({ adId: req.params.id }).sort({ createdAt: -1 })
  const avg =
    ratings.length === 0
      ? 0
      : ratings.reduce((s, r) => s + r.stars, 0) / ratings.length
  res.json({
    ratings: ratings.map((r) => ({
      adId: r.adId.toString(),
      userId: r.userId.toString(),
      userName: r.userName,
      stars: r.stars,
      comment: r.comment,
      createdAt: r.createdAt,
    })),
    average: avg,
    count: ratings.length,
  })
})

router.post('/:id/ratings', requireAuth, async (req, res) => {
  const stars = Number(req.body.stars)
  if (stars < 1 || stars > 5) return res.status(400).json({ error: 'Stars 1–5 required' })

  const rating = await Rating.findOneAndUpdate(
    { adId: req.params.id, userId: req.user._id },
    {
      adId: req.params.id,
      userId: req.user._id,
      userName: `${req.user.firstName} ${req.user.lastName}`,
      stars,
      comment: req.body.comment || '',
    },
    { upsert: true, new: true }
  )
  res.json({ rating })
})

export default router
