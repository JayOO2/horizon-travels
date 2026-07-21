import mongoose from 'mongoose'

const taxiBookingSchema = new mongoose.Schema(
  {
    bookingRef: { type: String, unique: true, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    memberId: { type: String, default: '' },
    passengerName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    pickup: { type: String, required: true },
    dropoff: { type: String, required: true },
    pickupLat: { type: Number, default: null },
    pickupLng: { type: Number, default: null },
    tripDate: { type: String, required: true },
    tripTime: { type: String, required: true },
    vehicleType: {
      type: String,
      enum: ['car', 'van', 'suv', 'luxury'],
      default: 'car',
    },
    passengers: { type: Number, default: 1, min: 1, max: 14 },
    estimatedFareLkr: { type: Number, default: 0 },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'assigned', 'completed', 'cancelled'],
      default: 'pending',
    },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
)

export const TaxiBooking = mongoose.model('TaxiBooking', taxiBookingSchema)
