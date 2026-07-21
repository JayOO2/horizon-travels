import axios from 'axios'
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

class ApiService {
  private api: AxiosInstance

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor to add token
    this.api.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('token')
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        // Don't hard-redirect on 401 in demo/mock mode (API often offline)
        if (error.response?.status === 401) {
          console.warn('API 401 — ignored in mock mode')
        }
        return Promise.reject(error)
      }
    )
  }

  // Auth endpoints
  async register(data: {
    firstName: string
    lastName: string
    email: string
    phone: string
    password: string
  }) {
    const response = await this.api.post('/auth/register', data)
    return response.data
  }

  async login(email: string, password: string) {
    const response = await this.api.post('/auth/login', { email, password })
    return response.data
  }

  async getProfile() {
    const response = await this.api.get('/auth/profile')
    return response.data
  }

  // Hotel endpoints
  async getHotels(params?: any) {
    const response = await this.api.get('/hotels', { params })
    return response.data
  }

  async getHotelById(id: string) {
    const response = await this.api.get(`/hotels/${id}`)
    return response.data
  }

  async searchHotels(params: any) {
    const response = await this.api.get('/hotels/search', { params })
    return response.data
  }

  // Room endpoints
  async getRoomsByHotel(hotelId: string, params?: any) {
    const response = await this.api.get(`/rooms/hotel/${hotelId}`, { params })
    return response.data
  }

  async getRoomById(id: string) {
    const response = await this.api.get(`/rooms/${id}`)
    return response.data
  }

  async checkRoomAvailability(roomId: string, checkInDate: string, checkOutDate: string) {
    const response = await this.api.get(`/rooms/${roomId}/availability`, {
      params: { checkInDate, checkOutDate },
    })
    return response.data
  }

  // Booking endpoints
  async createBooking(data: {
    hotel: string
    roomId: string
    checkInDate: string
    checkOutDate: string
    numberOfGuests: number
    totalPrice: number
    specialRequests?: string
  }) {
    const response = await this.api.post('/bookings', data)
    return response.data
  }

  async getMyBookings(status?: string) {
    const response = await this.api.get('/bookings/my-bookings', {
      params: status ? { status } : {},
    })
    return response.data
  }

  async getBookingById(id: string) {
    const response = await this.api.get(`/bookings/${id}`)
    return response.data
  }

  async cancelBooking(id: string) {
    const response = await this.api.patch(`/bookings/${id}/cancel`)
    return response.data
  }
}

export default new ApiService()
