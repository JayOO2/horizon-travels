import mongoose from 'mongoose'

const bankSnapshotSchema = new mongoose.Schema(
  {
    accountHolderName: String,
    bankName: String,
    branchName: String,
    accountNumber: String,
    accountType: String,
    nic: String,
    email: String,
  },
  { _id: false }
)

const withdrawalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'LKR' },
    note: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'processing', 'paid', 'rejected'],
      default: 'pending',
    },
    bankSnapshot: bankSnapshotSchema,
    adminNote: String,
    processedAt: Date,
  },
  { timestamps: true }
)

export const Withdrawal = mongoose.model('Withdrawal', withdrawalSchema)
