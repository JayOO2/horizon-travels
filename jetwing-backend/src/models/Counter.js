import mongoose from 'mongoose'

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
})

export const Counter = mongoose.model('Counter', counterSchema)

/** Returns next sequential number for key, e.g. memberId → 1, 2, 3… */
export async function nextSeq(key) {
  const doc = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  )
  return doc.seq
}

/**
 * Human-readable Member ID for identification
 * Format: HTM-000001, HTM-000002, …
 */
export async function nextMemberId() {
  const n = await nextSeq('memberId')
  return `HTM-${String(n).padStart(6, '0')}`
}
