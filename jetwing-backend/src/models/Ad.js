import mongoose from 'mongoose'

const adSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    discountLabel: { type: String, default: 'Offer' },
    priceFrom: { type: Number, required: true, min: 0 },
    priceUnit: { type: String, enum: ['per_room', 'per_day'], default: 'per_day' },
    summary: { type: String, default: '' },
    description: { type: String, default: '' },
    /** Google Maps destination e.g. "Jetwing Blue, Negombo, Sri Lanka" */
    location: { type: String, default: '' },
    image: { type: String, default: '' },
    images: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const Ad = mongoose.model('Ad', adSchema)
