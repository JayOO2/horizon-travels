<template>
  <div class="wrap">
    <h2>Taxi bookings</h2>
    <p class="hint">Manage travel taxi requests. Status: pending → confirmed → assigned → completed.</p>

    <div class="filters">
      <el-select v-model="status" clearable placeholder="All statuses" style="width: 180px" @change="load">
        <el-option label="Pending" value="pending" />
        <el-option label="Confirmed" value="confirmed" />
        <el-option label="Assigned" value="assigned" />
        <el-option label="Completed" value="completed" />
        <el-option label="Cancelled" value="cancelled" />
      </el-select>
      <el-button @click="load" :loading="loading">Refresh</el-button>
    </div>

    <el-table :data="bookings" stripe v-loading="loading" empty-text="No taxi bookings">
      <el-table-column prop="bookingRef" label="Ref" width="110" />
      <el-table-column prop="passengerName" label="Passenger" min-width="120" />
      <el-table-column prop="phone" label="Phone" width="130" />
      <el-table-column prop="memberId" label="Member ID" width="120" />
      <el-table-column label="Route" min-width="200">
        <template #default="{ row }">
          <div>{{ row.pickup }}</div>
          <div class="to">→ {{ row.dropoff }}</div>
        </template>
      </el-table-column>
      <el-table-column label="When" width="130">
        <template #default="{ row }">{{ row.tripDate }} {{ row.tripTime }}</template>
      </el-table-column>
      <el-table-column prop="vehicleLabel" label="Vehicle" width="130" />
      <el-table-column label="Est. LKR" width="110">
        <template #default="{ row }">{{ row.estimatedFareLkr?.toLocaleString() }}</template>
      </el-table-column>
      <el-table-column prop="status" label="Status" width="110" />
      <el-table-column label="Actions" width="280" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="primary" @click="setStatus(row.id, 'confirmed')">Confirm</el-button>
          <el-button size="small" @click="setStatus(row.id, 'assigned')">Assign</el-button>
          <el-button size="small" type="success" @click="setStatus(row.id, 'completed')">Done</el-button>
          <el-button size="small" type="danger" plain @click="setStatus(row.id, 'cancelled')">Cancel</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { apiError, http } from '@/services/http'

const bookings = ref<Array<Record<string, unknown>>>([])
const loading = ref(false)
const status = ref('')

async function load() {
  loading.value = true
  try {
    const { data } = await http.get('/taxi/admin', {
      params: status.value ? { status: status.value } : {},
    })
    bookings.value = data.bookings || []
  } catch (e) {
    ElMessage.error(apiError(e, 'Failed to load — is API running?'))
  } finally {
    loading.value = false
  }
}

async function setStatus(id: string, s: string) {
  try {
    await http.patch(`/taxi/admin/${id}`, { status: s })
    ElMessage.success(`Status → ${s}`)
    await load()
  } catch (e) {
    ElMessage.error(apiError(e))
  }
}

onMounted(load)
</script>

<style scoped>
.wrap {
  padding: 8px;
}
.hint {
  color: #666;
  margin: 0.35rem 0 1rem;
}
.filters {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.to {
  color: #888;
  font-size: 0.85rem;
}
</style>
