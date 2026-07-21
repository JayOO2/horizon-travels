import mongoose from 'mongoose'

const ratingSchema = new mongoose.Schema(
  {
    adId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ad', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, default: '' },
    stars: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: '' },
  },
  { timestamps: true }
)

ratingSchema.index({ adId: 1, userId: 1 }, { unique: true })

export const Rating = mongoose.model('Rating', ratingSchema)
