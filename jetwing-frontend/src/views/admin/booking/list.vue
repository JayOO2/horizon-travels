<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="120px">
      <el-form-item label="Hotel" prop="hotel">
        <el-select
          v-model="queryParams.hotel"
          placeholder="Select hotel"
          clearable
          filterable
          style="width: 200px"
        >
          <el-option
            v-for="hotel in hotelOptions"
            :key="hotel._id"
            :label="hotel.name"
            :value="hotel._id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="User Email" prop="userEmail">
        <el-input
          v-model="queryParams.userEmail"
          placeholder="Enter user email"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="Status" prop="status">
        <el-select v-model="queryParams.status" placeholder="Select status" clearable>
          <el-option label="Pending" value="pending" />
          <el-option label="Confirmed" value="confirmed" />
          <el-option label="Cancelled" value="cancelled" />
          <el-option label="Completed" value="completed" />
        </el-select>
      </el-form-item>
      <el-form-item label="Payment Status" prop="paymentStatus">
        <el-select v-model="queryParams.paymentStatus" placeholder="Select payment status" clearable>
          <el-option label="Pending" value="pending" />
          <el-option label="Paid" value="paid" />
          <el-option label="Refunded" value="refunded" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :icon="Search" @click="handleQuery">Search</el-button>
        <el-button :icon="Refresh" @click="resetQuery">Reset</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          :icon="Edit"
          :disabled="single"
          @click="handleUpdate"
        >Edit Status</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          :icon="Close"
          :disabled="multiple"
          @click="handleCancelBatch"
        >Cancel Bookings</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          :icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
        >Delete</el-button>
      </el-col>
      <el-col :span="1.5" style="margin-left: auto;">
        <el-button circle :icon="Search" @click="showSearch = !showSearch" />
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="bookingList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="ID" align="center" prop="_id" width="100" show-overflow-tooltip />
      <el-table-column label="Hotel" align="center" prop="hotel.name" min-width="140" />
      <el-table-column label="Room" align="center" prop="room.roomNumber" width="100">
        <template #default="scope">
          <span v-if="scope.row.room">{{ scope.row.room.roomNumber }} ({{ scope.row.room.type }})</span>
          <span v-else>N/A</span>
        </template>
      </el-table-column>
      <el-table-column label="Guest" align="center" min-width="150">
        <template #default="scope">
          <div v-if="scope.row.user">
            <div>{{ scope.row.user.firstName }} {{ scope.row.user.lastName }}</div>
            <div style="font-size: 12px; color: #999;">{{ scope.row.user.email }}</div>
          </div>
          <span v-else>N/A</span>
        </template>
      </el-table-column>
      <el-table-column label="Check-in" align="center" prop="checkInDate" width="110">
        <template #default="scope">
          {{ formatDate(scope.row.checkInDate) }}
        </template>
      </el-table-column>
      <el-table-column label="Check-out" align="center" prop="checkOutDate" width="110">
        <template #default="scope">
          {{ formatDate(scope.row.checkOutDate) }}
        </template>
      </el-table-column>
      <el-table-column label="Guests" align="center" prop="numberOfGuests" width="80" />
      <el-table-column label="Total Price" align="center" prop="totalPrice" width="110">
        <template #default="scope">
          ${{ scope.row.totalPrice.toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column label="Status" align="center" prop="status" width="110">
        <template #default="scope">
          <el-tag :type="getStatusTag(scope.row.status)">
            {{ formatStatus(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Payment" align="center" prop="paymentStatus" width="110">
        <template #default="scope">
          <el-tag :type="getPaymentTag(scope.row.paymentStatus)">
            {{ formatStatus(scope.row.paymentStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Actions" align="center" width="200" fixed="right">
        <template #default="scope">
          <el-button
            type="primary"
            size="small"
            :icon="View"
            @click="handleView(scope.row)"
            link
          >View</el-button>
          <el-button
            type="success"
            size="small"
            :icon="Edit"
            @click="handleUpdate(scope.row)"
            link
          >Edit</el-button>
          <el-button
            v-if="scope.row.status !== 'cancelled'"
            type="warning"
            size="small"
            :icon="Close"
            @click="handleCancel(scope.row)"
            link
          >Cancel</el-button>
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

    <!-- View Dialog -->
    <el-dialog title="Booking Details" v-model="viewDialogVisible" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="Booking ID">{{ viewData._id }}</el-descriptions-item>
        <el-descriptions-item label="Status">
          <el-tag :type="getStatusTag(viewData.status)">
            {{ formatStatus(viewData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="Hotel">{{ viewData.hotel?.name }}</el-descriptions-item>
        <el-descriptions-item label="Room">
          {{ viewData.room?.roomNumber }} ({{ viewData.room?.type }})
        </el-descriptions-item>
        <el-descriptions-item label="Guest Name">
          {{ viewData.user?.firstName }} {{ viewData.user?.lastName }}
        </el-descriptions-item>
        <el-descriptions-item label="Guest Email">{{ viewData.user?.email }}</el-descriptions-item>
        <el-descriptions-item label="Guest Phone">{{ viewData.user?.phone }}</el-descriptions-item>
        <el-descriptions-item label="Number of Guests">{{ viewData.numberOfGuests }}</el-descriptions-item>
        <el-descriptions-item label="Check-in Date">
          {{ formatDate(viewData.checkInDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="Check-out Date">
          {{ formatDate(viewData.checkOutDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="Total Price">
          ${{ viewData.totalPrice?.toFixed(2) }}
        </el-descriptions-item>
        <el-descriptions-item label="Payment Status">
          <el-tag :type="getPaymentTag(viewData.paymentStatus)">
            {{ formatStatus(viewData.paymentStatus) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="Payment Method" v-if="viewData.paymentMethod">
          {{ viewData.paymentMethod }}
        </el-descriptions-item>
        <el-descriptions-item label="Created At">
          {{ formatDateTime(viewData.createdAt) }}
        </el-descriptions-item>
        <el-descriptions-item label="Special Requests" :span="2" v-if="viewData.specialRequests">
          {{ viewData.specialRequests }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewDialogVisible = false">Close</el-button>
      </template>
    </el-dialog>

    <!-- Edit Status Dialog -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="600px" @close="cancel">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="140px">
        <el-form-item label="Booking Status" prop="status">
          <el-select v-model="form.status" placeholder="Select status" style="width: 100%">
            <el-option label="Pending" value="pending" />
            <el-option label="Confirmed" value="confirmed" />
            <el-option label="Cancelled" value="cancelled" />
            <el-option label="Completed" value="completed" />
          </el-select>
        </el-form-item>
        <el-form-item label="Payment Status" prop="paymentStatus">
          <el-select v-model="form.paymentStatus" placeholder="Select payment status" style="width: 100%">
            <el-option label="Pending" value="pending" />
            <el-option label="Paid" value="paid" />
            <el-option label="Refunded" value="refunded" />
          </el-select>
        </el-form-item>
        <el-form-item label="Payment Method" prop="paymentMethod">
          <el-input v-model="form.paymentMethod" placeholder="Enter payment method (optional)" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancel">Cancel</el-button>
        <el-button type="primary" @click="submitForm">Confirm</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'
import { Search, Refresh, Edit, Delete, Close, View } from '@element-plus/icons-vue'
import { bookingService, hotelService } from '@/api/admin'

// State
const loading = ref(false)
const showSearch = ref(true)
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const bookingList = ref<any[]>([])
const hotelOptions = ref<any[]>([])
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('')
const selectedIds = ref<string[]>([])
const viewData = ref<any>({})

const queryFormRef = ref<FormInstance>()
const formRef = ref<FormInstance>()

// Query params
const queryParams = reactive({
  page: 1,
  limit: 10,
  hotel: '',
  userEmail: '',
  status: '',
  paymentStatus: ''
})

// Form data
const form = reactive({
  _id: '',
  status: 'pending',
  paymentStatus: 'pending',
  paymentMethod: ''
})

// Form validation rules
const rules = reactive<FormRules>({
  status: [
    { required: true, message: 'Status is required', trigger: 'change' }
  ],
  paymentStatus: [
    { required: true, message: 'Payment status is required', trigger: 'change' }
  ]
})

// Helper methods
const getStatusTag = (status: string) => {
  const tagMap: any = {
    pending: 'info',
    confirmed: 'success',
    cancelled: 'danger',
    completed: ''
  }
  return tagMap[status] || ''
}

const getPaymentTag = (status: string) => {
  const tagMap: any = {
    pending: 'warning',
    paid: 'success',
    refunded: 'info'
  }
  return tagMap[status] || ''
}

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatDate = (date: string | Date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  })
}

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

// Methods
const loadHotels = async () => {
  try {
    const response = await hotelService.getAll({ limit: 1000 })
    hotelOptions.value = response.hotels || []
  } catch (error) {
    ElMessage.error('Failed to load hotels')
  }
}

const getList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      limit: queryParams.limit
    }
    if (queryParams.hotel) params.hotel = queryParams.hotel
    if (queryParams.userEmail) params.userEmail = queryParams.userEmail
    if (queryParams.status) params.status = queryParams.status
    if (queryParams.paymentStatus) params.paymentStatus = queryParams.paymentStatus

    const response = await bookingService.getAll(params)
    bookingList.value = response.bookings || []
    total.value = response.pagination?.total || 0
  } catch (error) {
    ElMessage.error('Failed to load bookings')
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

const handleView = (row: any) => {
  viewData.value = { ...row }
  viewDialogVisible.value = true
}

const handleUpdate = (row?: any) => {
  resetForm()
  const id = row?._id || selectedIds.value[0]
  bookingService.getById(id).then(res => {
    Object.assign(form, {
      _id: res._id,
      status: res.status,
      paymentStatus: res.paymentStatus,
      paymentMethod: res.paymentMethod || ''
    })
    dialogTitle.value = 'Update Booking Status'
    dialogVisible.value = true
  }).catch(() => {
    ElMessage.error('Failed to load booking data')
  })
}

const handleCancel = (row: any) => {
  ElMessageBox.confirm(
    'Are you sure you want to cancel this booking?',
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    return bookingService.cancel(row._id)
  }).then(() => {
    ElMessage.success('Booking cancelled successfully')
    getList()
  }).catch(() => {})
}

const handleCancelBatch = () => {
  ElMessageBox.confirm(
    'Are you sure you want to cancel the selected bookings?',
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    const promises = selectedIds.value.map(id => bookingService.cancel(id))
    return Promise.all(promises)
  }).then(() => {
    ElMessage.success('Bookings cancelled successfully')
    getList()
  }).catch(() => {})
}

const handleDelete = (row?: any) => {
  const ids = row?._id ? [row._id] : selectedIds.value
  ElMessageBox.confirm(
    'Are you sure you want to delete the selected booking(s)?',
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    const promises = ids.map(id => bookingService.delete(id))
    return Promise.all(promises)
  }).then(() => {
    ElMessage.success('Deleted successfully')
    getList()
  }).catch(() => {})
}

const handleSelectionChange = (selection: any[]) => {
  selectedIds.value = selection.map(item => item._id)
  single.value = selection.length !== 1
  multiple.value = selection.length === 0
}

const submitForm = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return

    try {
      await bookingService.update(form._id, {
        status: form.status,
        paymentStatus: form.paymentStatus,
        paymentMethod: form.paymentMethod
      })
      ElMessage.success('Updated successfully')
      dialogVisible.value = false
      getList()
    } catch (error: any) {
      ElMessage.error(error.message || 'Operation failed')
    }
  })
}

const cancel = () => {
  dialogVisible.value = false
  resetForm()
}

const resetForm = () => {
  Object.assign(form, {
    _id: '',
    status: 'pending',
    paymentStatus: 'pending',
    paymentMethod: ''
  })
  formRef.value?.resetFields()
}

// Lifecycle
onMounted(() => {
  loadHotels()
  getList()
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
