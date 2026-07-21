<template>
  <div class="app-container">
    <el-card shadow="never" class="mb20">
      <template #header>
        <div class="card-header">
          <span>Server Information</span>
          <el-button type="primary" :icon="Refresh" @click="loadSystemInfo" :loading="loading">
            Refresh
          </el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <!-- System Info Tab -->
        <el-tab-pane label="System Info" name="system">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="Hostname">{{ systemInfo.hostname }}</el-descriptions-item>
            <el-descriptions-item label="Platform">{{ systemInfo.platform }}</el-descriptions-item>
            <el-descriptions-item label="Architecture">{{ systemInfo.arch }}</el-descriptions-item>
            <el-descriptions-item label="OS Type">{{ systemInfo.type }}</el-descriptions-item>
            <el-descriptions-item label="OS Release">{{ systemInfo.release }}</el-descriptions-item>
            <el-descriptions-item label="Total Memory">{{ formatBytes(systemInfo.totalMemory) }}</el-descriptions-item>
            <el-descriptions-item label="Free Memory">{{ formatBytes(systemInfo.freeMemory) }}</el-descriptions-item>
            <el-descriptions-item label="IP Address">{{ systemInfo.ip }}</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>

        <!-- Runtime Info Tab -->
        <el-tab-pane label="Runtime Info" name="runtime">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="Node Version">{{ runtimeInfo.nodeVersion }}</el-descriptions-item>
            <el-descriptions-item label="Process ID">{{ runtimeInfo.pid }}</el-descriptions-item>
            <el-descriptions-item label="Uptime">{{ formatUptime(runtimeInfo.uptime) }}</el-descriptions-item>
            <el-descriptions-item label="Working Directory">{{ runtimeInfo.cwd }}</el-descriptions-item>
            <el-descriptions-item label="Executable Path" :span="2">{{ runtimeInfo.execPath }}</el-descriptions-item>
            <el-descriptions-item label="Platform">{{ runtimeInfo.platform }}</el-descriptions-item>
            <el-descriptions-item label="Architecture">{{ runtimeInfo.arch }}</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>

        <!-- CPU Info Tab -->
        <el-tab-pane label="CPU Info" name="cpu">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-title">CPU Count</div>
                  <div class="stat-value">{{ cpuInfo.count }}</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-title">CPU Usage</div>
                  <div class="stat-value">
                    <el-progress
                      :percentage="cpuInfo.usage"
                      :color="getProgressColor(cpuInfo.usage)"
                      :stroke-width="20"
                    />
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>
          <el-divider />
          <el-table :data="cpuInfo.cpus" border>
            <el-table-column label="CPU #" type="index" width="80" align="center" />
            <el-table-column label="Model" prop="model" min-width="200" />
            <el-table-column label="Speed (MHz)" prop="speed" width="120" align="center" />
            <el-table-column label="User %" width="100" align="center">
              <template #default="scope">
                {{ ((scope.row.times.user / getTotalTime(scope.row.times)) * 100).toFixed(2) }}%
              </template>
            </el-table-column>
            <el-table-column label="System %" width="100" align="center">
              <template #default="scope">
                {{ ((scope.row.times.sys / getTotalTime(scope.row.times)) * 100).toFixed(2) }}%
              </template>
            </el-table-column>
            <el-table-column label="Idle %" width="100" align="center">
              <template #default="scope">
                {{ ((scope.row.times.idle / getTotalTime(scope.row.times)) * 100).toFixed(2) }}%
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- Memory Info Tab -->
        <el-tab-pane label="Memory Info" name="memory">
          <el-row :gutter="20" class="mb20">
            <el-col :span="8">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-title">Total Memory</div>
                  <div class="stat-value">{{ formatBytes(memoryInfo.system.total) }}</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-title">Used Memory</div>
                  <div class="stat-value">{{ formatBytes(memoryInfo.system.used) }}</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-title">Free Memory</div>
                  <div class="stat-value">{{ formatBytes(memoryInfo.system.free) }}</div>
                </div>
              </el-card>
            </el-col>
          </el-row>
          <el-card shadow="hover">
            <div class="stat-title">System Memory Usage</div>
            <el-progress
              :percentage="memoryInfo.system.usagePercent"
              :color="getProgressColor(memoryInfo.system.usagePercent)"
              :stroke-width="30"
              :text-inside="true"
            />
          </el-card>
          <el-divider />
          <el-descriptions title="Node.js Heap Memory" :column="2" border>
            <el-descriptions-item label="Total Heap">{{ formatBytes(memoryInfo.heap.total) }}</el-descriptions-item>
            <el-descriptions-item label="Used Heap">{{ formatBytes(memoryInfo.heap.used) }}</el-descriptions-item>
            <el-descriptions-item label="Heap Limit">{{ formatBytes(memoryInfo.heap.limit) }}</el-descriptions-item>
            <el-descriptions-item label="Usage">
              <el-progress
                :percentage="memoryInfo.heap.usagePercent"
                :color="getProgressColor(memoryInfo.heap.usagePercent)"
              />
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>

        <!-- Disk Info Tab -->
        <el-tab-pane label="Disk Info" name="disk">
          <el-table :data="diskInfo" border>
            <el-table-column label="Drive" prop="drive" width="100" align="center" />
            <el-table-column label="Total" prop="total" width="150" align="center">
              <template #default="scope">
                {{ formatBytes(scope.row.total) }}
              </template>
            </el-table-column>
            <el-table-column label="Used" prop="used" width="150" align="center">
              <template #default="scope">
                {{ formatBytes(scope.row.used) }}
              </template>
            </el-table-column>
            <el-table-column label="Free" prop="free" width="150" align="center">
              <template #default="scope">
                {{ formatBytes(scope.row.free) }}
              </template>
            </el-table-column>
            <el-table-column label="Usage" min-width="200">
              <template #default="scope">
                <el-progress
                  :percentage="scope.row.usagePercent"
                  :color="getProgressColor(scope.row.usagePercent)"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- Load Average Tab -->
        <el-tab-pane label="Load Average" name="load" v-if="loadAverage && loadAverage.length">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-title">1 Minute</div>
                  <div class="stat-value">{{ loadAverage[0]?.toFixed(2) || 'N/A' }}</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-title">5 Minutes</div>
                  <div class="stat-value">{{ loadAverage[1]?.toFixed(2) || 'N/A' }}</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-title">15 Minutes</div>
                  <div class="stat-value">{{ loadAverage[2]?.toFixed(2) || 'N/A' }}</div>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import api from '@/services/api'

// State
const loading = ref(false)
const activeTab = ref('system')
const systemInfo = ref<any>({})
const runtimeInfo = ref<any>({})
const cpuInfo = ref<any>({ cpus: [], count: 0, usage: 0 })
const memoryInfo = ref<any>({
  system: { total: 0, used: 0, free: 0, usagePercent: 0 },
  heap: { total: 0, used: 0, limit: 0, usagePercent: 0 }
})
const diskInfo = ref<any[]>([])
const loadAverage = ref<number[]>([])
const refreshInterval = ref<number>()

// Helper methods
const formatBytes = (bytes: number) => {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

const formatUptime = (seconds: number) => {
  if (!seconds) return 'N/A'
  const days = Math.floor(seconds / (24 * 60 * 60))
  const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60))
  const minutes = Math.floor((seconds % (60 * 60)) / 60)
  return `${days}d ${hours}h ${minutes}m`
}

const getProgressColor = (percent: number) => {
  if (percent < 50) return '#67c23a'
  if (percent < 80) return '#e6a23c'
  return '#f56c6c'
}

const getTotalTime = (times: any) => {
  return times.user + times.nice + times.sys + times.idle + times.irq
}

// Methods
const loadSystemInfo = async () => {
  loading.value = true
  try {
    const response = await api.get('/monitor/info')
    const data = response.data
    
    systemInfo.value = data.system || {}
    runtimeInfo.value = data.runtime || {}
    cpuInfo.value = data.cpu || { cpus: [], count: 0, usage: 0 }
    memoryInfo.value = data.memory || {
      system: { total: 0, used: 0, free: 0, usagePercent: 0 },
      heap: { total: 0, used: 0, limit: 0, usagePercent: 0 }
    }
    diskInfo.value = data.disk || []
    loadAverage.value = data.loadAverage || []
  } catch (error) {
    ElMessage.error('Failed to load system information')
  } finally {
    loading.value = false
  }
}

// Auto refresh every 5 seconds
const startAutoRefresh = () => {
  refreshInterval.value = window.setInterval(() => {
    loadSystemInfo()
  }, 5000)
}

const stopAutoRefresh = () => {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
  }
}

// Lifecycle
onMounted(() => {
  loadSystemInfo()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
  background: #f0f2f5;
}

.mb20 {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-card {
  text-align: center;
  padding: 10px 0;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}
</style>
