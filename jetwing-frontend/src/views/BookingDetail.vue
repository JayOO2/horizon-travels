<template>
  <div class="booking-detail-page">
    <van-nav-bar title="Booking Details" left-arrow @click-left="$router.back()" />

    <van-loading v-if="bookingStore.loading && !bookingStore.currentBooking" />

    <div v-else-if="bookingStore.currentBooking">
      <!-- Booking Status -->
      <div class="status-section">
        <van-tag :type="getStatusType(bookingStore.currentBooking.status)" size="large">
          {{ bookingStore.currentBooking.status.toUpperCase() }}
        </van-tag>
        <p class="booking-id">Booking ID: {{ bookingStore.currentBooking._id }}</p>
      </div>

      <!-- Hotel Info -->
      <van-cell-group title="Hotel Information" inset>
        <van-cell :title="bookingStore.currentBooking.hotel.name" />
        <van-cell 
          title="Address" 
          :value="`${bookingStore.currentBooking.hotel.address.street}, ${bookingStore.currentBooking.hotel.address.city}`" 
        />
        <van-cell title="Phone" :value="bookingStore.currentBooking.hotel.phone" />
      </van-cell-group>

      <!-- Room Info -->
      <van-cell-group title="Room Information" inset>
        <van-cell title="Room Number" :value="bookingStore.currentBooking.room.roomNumber" />
        <van-cell title="Room Type" :value="bookingStore.currentBooking.room.type" />
        <van-cell title="Price per Night" :value="`LKR ${bookingStore.currentBooking.room.price.toLocaleString()}`" />
      </van-cell-group>

      <!-- Booking Details -->
      <van-cell-group title="Booking Details" inset>
        <van-cell title="Check-in Date" :value="formatDate(bookingStore.currentBooking.checkInDate)" />
        <van-cell title="Check-out Date" :value="formatDate(bookingStore.currentBooking.checkOutDate)" />
        <van-cell title="Number of Guests" :value="bookingStore.currentBooking.numberOfGuests.toString()" />
        <van-cell title="Total Price" :value="`LKR ${bookingStore.currentBooking.totalPrice.toLocaleString()}`" />
        <van-cell 
          v-if="bookingStore.currentBooking.specialRequests" 
          title="Special Requests" 
          :value="bookingStore.currentBooking.specialRequests" 
        />
      </van-cell-group>

      <!-- Payment Status -->
      <van-cell-group title="Payment Information" inset>
        <van-cell title="Payment Status">
          <template #value>
            <van-tag :type="bookingStore.currentBooking.paymentStatus === 'paid' ? 'success' : 'warning'">
              {{ bookingStore.currentBooking.paymentStatus }}
            </van-tag>
          </template>
        </van-cell>
      </van-cell-group>

      <!-- Actions -->
      <div v-if="bookingStore.currentBooking.status === 'pending' || bookingStore.currentBooking.status === 'confirmed'" class="actions-section">
        <van-button 
          block 
          type="danger" 
          @click="handleCancel"
          :loading="bookingStore.loading"
        >
          Cancel Booking
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/booking'
import { showConfirmDialog } from 'vant'

const route = useRoute()
const router = useRouter()
const bookingStore = useBookingStore()

onMounted(async () => {
  const bookingId = route.params.id as string
  await bookingStore.fetchBookingById(bookingId)
})

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'warning',
    confirmed: 'success',
    cancelled: 'danger',
    completed: 'primary',
  }
  return typeMap[status] || 'default'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const handleCancel = async () => {
  if (!bookingStore.currentBooking) return

  try {
    await showConfirmDialog({
      title: 'Cancel Booking',
      message: 'Are you sure you want to cancel this booking? This action cannot be undone.',
    })
    
    await bookingStore.cancelBooking(bookingStore.currentBooking._id)
    router.push('/dashboard')
  } catch (error) {
    // User cancelled the dialog
  }
}
</script>

<style scoped>
.booking-detail-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 20px;
}

.status-section {
  background: white;
  padding: 24px;
  text-align: center;
  margin-bottom: 16px;
}

.booking-id {
  margin-top: 12px;
  color: #666;
  font-size: 12px;
}

.actions-section {
  padding: 16px;
}
</style>
