import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Booking } from '@/types'
import api from '@/services/api'
import { showToast } from 'vant'

export const useBookingStore = defineStore('booking', () => {
  const bookings = ref<Booking[]>([])
  const currentBooking = ref<Booking | null>(null)
  const loading = ref(false)

  async function createBooking(data: {
    hotel: string
    roomId: string
    checkInDate: string
    checkOutDate: string
    numberOfGuests: number
    totalPrice: number
    specialRequests?: string
  }) {
    try {
      loading.value = true
      const response = await api.createBooking(data)
      currentBooking.value = response.booking
      showToast({ message: 'Booking created successfully!', type: 'success' })
      return response
    } catch (error: any) {
      showToast({ message: error.response?.data?.error || 'Failed to create booking', type: 'fail' })
      throw error
    } finally {
      loading.value = false
    }
  }

  async function fetchMyBookings(status?: string) {
    try {
      loading.value = true
      const response = await api.getMyBookings(status)
      bookings.value = response.bookings
      return response
    } catch (error: any) {
      showToast({ message: error.response?.data?.error || 'Failed to load bookings', type: 'fail' })
      throw error
    } finally {
      loading.value = false
    }
  }

  async function fetchBookingById(id: string) {
    try {
      loading.value = true
      const response = await api.getBookingById(id)
      currentBooking.value = response.booking
      return response.booking
    } catch (error: any) {
      showToast({ message: error.response?.data?.error || 'Failed to load booking', type: 'fail' })
      throw error
    } finally {
      loading.value = false
    }
  }

  async function cancelBooking(id: string) {
    try {
      loading.value = true
      const response = await api.cancelBooking(id)
      showToast({ message: 'Booking cancelled successfully', type: 'success' })
      // Update the booking in the list
      const index = bookings.value.findIndex((b) => b._id === id)
      if (index !== -1) {
        bookings.value[index].status = 'cancelled'
      }
      if (currentBooking.value && currentBooking.value._id === id) {
        currentBooking.value.status = 'cancelled'
      }
      return response
    } catch (error: any) {
      showToast({ message: error.response?.data?.error || 'Failed to cancel booking', type: 'fail' })
      throw error
    } finally {
      loading.value = false
    }
  }

  function clearCurrentBooking() {
    currentBooking.value = null
  }

  return {
    bookings,
    currentBooking,
    loading,
    createBooking,
    fetchMyBookings,
    fetchBookingById,
    cancelBooking,
    clearCurrentBooking,
  }
})
