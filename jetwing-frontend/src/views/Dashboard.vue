<template>
  <div class="dashboard-page">
    <van-nav-bar title="My Dashboard">
      <template #right>
        <van-icon name="setting-o" size="20" @click="showActions = true" />
      </template>
    </van-nav-bar>

    <!-- User Info -->
    <div class="user-info">
      <van-icon name="user-circle-o" size="50" />
      <h2 v-if="authStore.user">{{ authStore.user.firstName }} {{ authStore.user.lastName }}</h2>
      <p v-if="authStore.user">{{ authStore.user.email }}</p>
    </div>

    <!-- Tabs for bookings -->
    <van-tabs v-model:active="activeTab" @change="onTabChange">
      <van-tab title="All Bookings" />
      <van-tab title="Pending" />
      <van-tab title="Confirmed" />
      <van-tab title="Cancelled" />
    </van-tabs>

    <!-- Bookings List -->
    <div class="bookings-section">
      <van-loading v-if="bookingStore.loading && bookingStore.bookings.length === 0" />
      
      <van-empty v-else-if="bookingStore.bookings.length === 0" description="No bookings found" />

      <div v-else>
        <div v-for="booking in bookingStore.bookings" :key="booking._id" class="booking-card">
          <van-card
            :title="booking.hotel.name"
            :desc="`Room ${booking.room.roomNumber} - ${booking.room.type}`"
            :thumb="booking.room.images[0] || 'https://via.placeholder.com/150x150?text=Room'"
          >
            <template #tags>
              <van-tag :type="getStatusType(booking.status)">{{ booking.status }}</van-tag>
              <van-tag plain>{{ formatDate(booking.checkInDate) }} - {{ formatDate(booking.checkOutDate) }}</van-tag>
            </template>
            <template #price>
              LKR {{ booking.totalPrice.toLocaleString() }}
            </template>
            <template #footer>
              <van-button size="small" @click="viewBooking(booking._id)">View Details</van-button>
              <van-button
                v-if="booking.status === 'pending' || booking.status === 'confirmed'"
                size="small"
                type="danger"
                @click="handleCancel(booking._id)"
              >
                Cancel
              </van-button>
            </template>
          </van-card>
        </div>
      </div>
    </div>

    <!-- Action Sheet -->
    <van-action-sheet v-model:show="showActions" :actions="actions" @select="onActionSelect" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useBookingStore } from '@/stores/booking'
import { showConfirmDialog } from 'vant'

const router = useRouter()
const authStore = useAuthStore()
const bookingStore = useBookingStore()

const activeTab = ref(0)
const showActions = ref(false)

const actions = [
  { name: 'Logout', color: '#ee0a24' },
  { name: 'Cancel' },
]

onMounted(async () => {
  await loadBookings()
})

const loadBookings = async (status?: string) => {
  await bookingStore.fetchMyBookings(status)
}

const onTabChange = (index: number) => {
  const statusMap: Record<number, string | undefined> = {
    0: undefined,
    1: 'pending',
    2: 'confirmed',
    3: 'cancelled',
  }
  loadBookings(statusMap[index])
}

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
    month: 'short',
    day: 'numeric',
  })
}

const viewBooking = (bookingId: string) => {
  router.push(`/bookings/${bookingId}`)
}

const handleCancel = async (bookingId: string) => {
  try {
    await showConfirmDialog({
      title: 'Cancel Booking',
      message: 'Are you sure you want to cancel this booking?',
    })
    
    await bookingStore.cancelBooking(bookingId)
  } catch (error) {
    // User cancelled the dialog
  }
}

const onActionSelect = (action: any) => {
  if (action.name === 'Logout') {
    authStore.logout()
    router.push('/login')
  }
  showActions.value = false
}
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 20px;
}

.user-info {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px 20px;
  text-align: center;
  color: white;
}

.user-info h2 {
  margin: 12px 0 4px;
  font-size: 22px;
}

.user-info p {
  opacity: 0.9;
  font-size: 14px;
}

.bookings-section {
  padding: 16px;
}

.booking-card {
  margin-bottom: 16px;
}
</style>
