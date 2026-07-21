import mongoose from 'mongoose'

const ledgerSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['commission', 'withdrawal_hold', 'withdrawal_refund', 'adjustment'],
      required: true,
    },
    amount: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    note: { type: String, default: '' },
    orderId: String,
    adId: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
)

const walletSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    balance: { type: Number, default: 0 },
    currency: { type: String, default: 'LKR' },
    ledger: { type: [ledgerSchema], default: [] },
  },
  { timestamps: true }
)

export const Wallet = mongoose.model('Wallet', walletSchema)
