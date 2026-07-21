import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Hotel, HotelFilters, Room, RoomFilters } from '@/types'
import api from '@/services/api'
import { showToast } from 'vant'

export const useHotelStore = defineStore('hotel', () => {
  const hotels = ref<Hotel[]>([])
  const currentHotel = ref<Hotel | null>(null)
  const rooms = ref<Room[]>([])
  const currentRoom = ref<Room | null>(null)
  const loading = ref(false)
  const pagination = ref({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1,
  })

  async function fetchHotels(filters?: HotelFilters) {
    try {
      loading.value = true
      const response = await api.getHotels(filters)
      hotels.value = response.hotels
      if (response.pagination) {
        pagination.value = response.pagination
      }
      return response
    } catch (error: any) {
      showToast({ message: error.response?.data?.error || 'Failed to load hotels', type: 'fail' })
      throw error
    } finally {
      loading.value = false
    }
  }

  async function fetchHotelById(id: string) {
    try {
      loading.value = true
      const response = await api.getHotelById(id)
      currentHotel.value = response.hotel
      return response.hotel
    } catch (error: any) {
      showToast({ message: error.response?.data?.error || 'Failed to load hotel', type: 'fail' })
      throw error
    } finally {
      loading.value = false
    }
  }

  async function searchHotels(filters: HotelFilters) {
    try {
      loading.value = true
      const response = await api.searchHotels(filters)
      hotels.value = response.hotels
      if (response.pagination) {
        pagination.value = response.pagination
      }
      return response
    } catch (error: any) {
      showToast({ message: error.response?.data?.error || 'Search failed', type: 'fail' })
      throw error
    } finally {
      loading.value = false
    }
  }

  async function fetchRoomsByHotel(hotelId: string, filters?: RoomFilters) {
    try {
      loading.value = true
      const response = await api.getRoomsByHotel(hotelId, filters)
      rooms.value = response.rooms
      return response
    } catch (error: any) {
      showToast({ message: error.response?.data?.error || 'Failed to load rooms', type: 'fail' })
      throw error
    } finally {
      loading.value = false
    }
  }

  async function fetchRoomById(id: string) {
    try {
      loading.value = true
      const response = await api.getRoomById(id)
      currentRoom.value = response.room
      return response.room
    } catch (error: any) {
      showToast({ message: error.response?.data?.error || 'Failed to load room', type: 'fail' })
      throw error
    } finally {
      loading.value = false
    }
  }

  async function checkAvailability(roomId: string, checkInDate: string, checkOutDate: string) {
    try {
      const response = await api.checkRoomAvailability(roomId, checkInDate, checkOutDate)
      return response
    } catch (error: any) {
      showToast({ message: error.response?.data?.error || 'Failed to check availability', type: 'fail' })
      throw error
    }
  }

  function clearCurrentHotel() {
    currentHotel.value = null
    rooms.value = []
  }

  function clearCurrentRoom() {
    currentRoom.value = null
  }

  return {
    hotels,
    currentHotel,
    rooms,
    currentRoom,
    loading,
    pagination,
    fetchHotels,
    fetchHotelById,
    searchHotels,
    fetchRoomsByHotel,
    fetchRoomById,
    checkAvailability,
    clearCurrentHotel,
    clearCurrentRoom,
  }
})
