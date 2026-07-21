import mongoose from 'mongoose'

const bankDetailsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    accountHolderName: { type: String, default: '' },
    bankName: { type: String, default: '' },
    branchName: { type: String, default: '' },
    accountNumber: { type: String, default: '' },
    accountType: { type: String, enum: ['savings', 'current'], default: 'savings' },
    nic: { type: String, default: '' },
    email: { type: String, default: '' },
  },
  { timestamps: true }
)

export const BankDetails = mongoose.model('BankDetails', bankDetailsSchema)
