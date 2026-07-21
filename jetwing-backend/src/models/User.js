import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
    /** Public member ID for identification e.g. HTM-000001 */
    memberId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
    },
    inviteCode: { type: String, default: '' },
    verifyStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    verifiedAt: Date,
    verifiedBy: String,
    rejectReason: String,
  },
  { timestamps: true }
)

export const User = mongoose.model('User', userSchema)
