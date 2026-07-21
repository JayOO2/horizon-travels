<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="User Name" prop="userName">
        <el-input
          v-model="queryParams.userName"
          placeholder="Enter username"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="IP Address" prop="ipaddr">
        <el-input
          v-model="queryParams.ipaddr"
          placeholder="Enter IP address"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :icon="Search" @click="handleQuery">Search</el-button>
        <el-button :icon="Refresh" @click="resetQuery">Reset</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          :icon="Delete"
          :disabled="multiple"
          @click="handleForceLogout"
        >Force Logout</el-button>
      </el-col>
      <el-col :span="1.5" style="margin-left: auto;">
        <el-button circle :icon="Search" @click="showSearch = !showSearch" />
        <el-button circle :icon="Refresh" @click="getList" />
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="onlineList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="Session No." align="center" width="80" type="index" />
      <el-table-column label="Token" align="center" prop="token" min-width="200" show-overflow-tooltip />
      <el-table-column label="User Name" align="center" prop="userName" width="140" />
      <el-table-column label="Full Name" align="center" min-width="150">
        <template #default="scope">
          {{ scope.row.user?.firstName }} {{ scope.row.user?.lastName }}
        </template>
      </el-table-column>
      <el-table-column label="Department" align="center" prop="deptName" width="120" />
      <el-table-column label="IP Address" align="center" prop="ipaddr" width="140" />
      <el-table-column label="Location" align="center" prop="loginLocation" width="180" />
      <el-table-column label="Browser" align="center" prop="browser" width="120" />
      <el-table-column label="OS" align="center" prop="os" width="100" />
      <el-table-column label="Login Time" align="center" prop="loginTime" width="160">
        <template #default="scope">
          {{ formatDateTime(scope.row.loginTime) }}
        </template>
      </el-table-column>
      <el-table-column label="Expires In" align="center" width="120">
        <template #default="scope">
          {{ getExpiresIn(scope.row.expireTime) }}
        </template>
      </el-table-column>
      <el-table-column label="Actions" align="center" width="120" fixed="right">
        <template #default="scope">
          <el-button
            type="danger"
            size="small"
            :icon="Delete"
            @click="handleForceLogout(scope.row)"
            link
          >Logout</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-show="total > 0"
      v-model:current-page="queryParams.page"
      v-model:page-size="queryParams.limit"
      :total="total"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="getList"
      @current-change="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox, FormInstance } from 'element-plus'
import { Search, Refresh, Delete } from '@element-plus/icons-vue'
import api from '@/services/api'

// State
const loading = ref(false)
const showSearch = ref(true)
const multiple = ref(true)
const total = ref(0)
const onlineList = ref<any[]>([])
const selectedTokens = ref<string[]>([])
const refreshInterval = ref<number>()

const queryFormRef = ref<FormInstance>()

// Query params
const queryParams = reactive({
  page: 1,
  limit: 10,
  userName: '',
  ipaddr: ''
})

// Helper methods
const formatDateTime = (date: string | Date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getExpiresIn = (expireTime: string | Date) => {
  if (!expireTime) return 'N/A'
  const now = new Date().getTime()
  const expire = new Date(expireTime).getTime()
  const diff = expire - now
  
  if (diff <= 0) return 'Expired'
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${minutes}m`
}

// Methods
const getList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      limit: queryParams.limit
    }
    if (queryParams.userName) params.userName = queryParams.userName
    if (queryParams.ipaddr) params.ipaddr = queryParams.ipaddr

    const response = await api.get('/tokens', { params })
    onlineList.value = response.data.tokens || []
    total.value = response.data.pagination?.total || 0
  } catch (error) {
    ElMessage.error('Failed to load online users')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.page = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const handleForceLogout = (row?: any) => {
  const tokens = row?.token ? [row.token] : selectedTokens.value
  const userName = row?.userName || 'selected users'
  
  ElMessageBox.confirm(
    `Are you sure you want to force logout ${userName}?`,
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(async () => {
    const promises = tokens.map(token => api.delete(`/tokens/${token}`))
    return Promise.all(promises)
  }).then(() => {
    ElMessage.success('User(s) logged out successfully')
    getList()
  }).catch(() => {})
}

const handleSelectionChange = (selection: any[]) => {
  selectedTokens.value = selection.map(item => item.token)
  multiple.value = selection.length === 0
}

// Auto refresh every 30 seconds
const startAutoRefresh = () => {
  refreshInterval.value = window.setInterval(() => {
    getList()
  }, 30000)
}

const stopAutoRefresh = () => {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
  }
}

// Lifecycle
onMounted(() => {
  getList()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
  background: #fff;
  border-radius: 4px;
}

.mb8 {
  margin-bottom: 8px;
}
</style>
