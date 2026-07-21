import mongoose from 'mongoose'

const inviteCodeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    label: { type: String, default: '' },
    active: { type: Boolean, default: true },
    usedCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export const InviteCode = mongoose.model('InviteCode', inviteCodeSchema)
