<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background-color: #409EFF;">
            <el-icon :size="32"><House /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalHotels }}</div>
            <div class="stat-label">Total Hotels</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background-color: #67C23A;">
            <el-icon :size="32"><Key /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalRooms }}</div>
            <div class="stat-label">Total Rooms</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background-color: #E6A23C;">
            <el-icon :size="32"><Document /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalBookings }}</div>
            <div class="stat-label">Total Bookings</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background-color: #F56C6C;">
            <el-icon :size="32"><User /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalUsers }}</div>
            <div class="stat-label">Total Users</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Recent Bookings</span>
              <el-button type="text" @click="$router.push('/admin/booking/list')">View All</el-button>
            </div>
          </template>
          <el-table :data="recentBookings" v-loading="loading">
            <el-table-column prop="orderNo" label="Order No" width="120" />
            <el-table-column prop="hotel.name" label="Hotel" />
            <el-table-column prop="status" label="Status">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Quick Actions</span>
            </div>
          </template>
          <div class="quick-actions">
            <el-button type="primary" :icon="Plus" @click="$router.push('/admin/hotel/list')">Add Hotel</el-button>
            <el-button type="success" :icon="Key" @click="$router.push('/admin/room/list')">Add Room</el-button>
            <el-button type="warning" :icon="User" @click="$router.push('/admin/user/list')">Manage Users</el-button>
            <el-button type="info" :icon="Document" @click="$router.push('/admin/booking/list')">View Bookings</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { House, Key, Document, User, Plus } from '@element-plus/icons-vue'
import { hotelService, bookingService } from '@/api/admin'

const loading = ref(false)

const stats = ref({
  totalHotels: 0,
  totalRooms: 0,
  totalBookings: 0,
  totalUsers: 0
})

const recentBookings = ref<any[]>([])

const getStatusType = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    confirmed: 'success',
    cancelled: 'danger',
    completed: 'info'
  }
  return map[status] || 'default'
}

const loadDashboardData = async () => {
  loading.value = true
  try {
    const [hotelsRes, bookingsRes] = await Promise.all([
      hotelService.getAll({ limit: 1 }),
      bookingService.getAll({ limit: 5 })
    ])
    
    stats.value.totalHotels = hotelsRes.pagination?.total || 0
    stats.value.totalBookings = bookingsRes.pagination?.total || 0
    recentBookings.value = bookingsRes.bookings || []
  } catch (error) {
    console.error('Failed to load dashboard data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
}

.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  padding: 20px;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 20px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-actions .el-button {
  width: 100%;
}
</style>
