export interface User {
  id: string
  /** Public member ID from backend e.g. HTM-000001 */
  memberId?: string | null
  userId?: number
  userName?: string
  nickName?: string
  firstName: string
  lastName: string
  email: string
  phone: string
  avatar?: string
  sex?: '0' | '1' | '2'
  role: 'customer' | 'admin' | 'hotel_manager'
  admin?: boolean
  permissions?: string[]
  roles?: any[]
  deptId?: number | null
  dept?: any
  status?: '0' | '1'
  delFlag?: '0' | '1'
  loginIp?: string
  loginDate?: Date
  verifyStatus?: string
  inviteCode?: string
}

export interface AuthResponse {
  message: string
  token: string
  user: User
}

export interface Hotel {
  _id: string
  name: string
  description: string
  address: {
    street: string
    city: string
    state: string
    country: string
    zipCode: string
    coordinates: {
      latitude: number
      longitude: number
    }
  }
  phone: string
  email: string
  images: string[]
  amenities: string[]
  rating: number
  totalRooms: number
  manager?: User
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Room {
  _id: string
  hotel: Hotel | string
  roomNumber: string
  type: 'single' | 'double' | 'suite' | 'deluxe' | 'presidential'
  description: string
  price: number
  maxOccupancy: number
  bedType: string
  size: number
  images: string[]
  amenities: string[]
  isAvailable: boolean
  createdAt: string
  updatedAt: string
}

export interface Booking {
  _id: string
  user: User | string
  hotel: Hotel
  room: Room
  checkInDate: string
  checkOutDate: string
  numberOfGuests: number
  totalPrice: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  paymentStatus: 'pending' | 'paid' | 'refunded'
  paymentMethod?: string
  specialRequests?: string
  createdAt: string
  updatedAt: string
}

export interface HotelFilters {
  search?: string
  city?: string
  minPrice?: number
  maxPrice?: number
  rating?: number
  amenities?: string[]
  page?: number
  limit?: number
}

export interface RoomFilters {
  type?: string
  minPrice?: number
  maxPrice?: number
  maxOccupancy?: number
}
