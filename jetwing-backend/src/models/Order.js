import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    adId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ad', required: true },
    adTitle: { type: String, required: true },
    orderValue: { type: Number, required: true },
    commission: { type: Number, required: true },
    commissionRate: { type: Number, default: 0.01 },
    status: { type: String, default: 'completed' },
  },
  { timestamps: true }
)

export const Order = mongoose.model('Order', orderSchema)
