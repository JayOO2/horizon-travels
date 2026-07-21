<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="Hotel Name" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="Enter hotel name"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="City" prop="city">
        <el-input
          v-model="queryParams.city"
          placeholder="Enter city"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="Status" prop="isActive">
        <el-select v-model="queryParams.isActive" placeholder="Select status" clearable>
          <el-option label="Active" :value="true" />
          <el-option label="Inactive" :value="false" />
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
          type="primary"
          plain
          :icon="Plus"
          @click="handleAdd"
        >Add Hotel</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          :icon="Edit"
          :disabled="single"
          @click="handleUpdate"
        >Edit</el-button>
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

    <el-table v-loading="loading" :data="hotelList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="ID" align="center" prop="_id" width="100" show-overflow-tooltip />
      <el-table-column label="Hotel Name" align="center" prop="name" min-width="150" />
      <el-table-column label="City" align="center" prop="address.city" width="120" />
      <el-table-column label="Country" align="center" prop="address.country" width="120" />
      <el-table-column label="Phone" align="center" prop="phone" width="140" />
      <el-table-column label="Email" align="center" prop="email" min-width="150" show-overflow-tooltip />
      <el-table-column label="Rating" align="center" prop="rating" width="80">
        <template #default="scope">
          <el-rate v-model="scope.row.rating" disabled show-score />
        </template>
      </el-table-column>
      <el-table-column label="Total Rooms" align="center" prop="totalRooms" width="100" />
      <el-table-column label="Status" align="center" prop="isActive" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.isActive ? 'success' : 'danger'">
            {{ scope.row.isActive ? 'Active' : 'Inactive' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Actions" align="center" width="180" fixed="right">
        <template #default="scope">
          <el-button
            type="primary"
            size="small"
            :icon="Edit"
            @click="handleUpdate(scope.row)"
            link
          >Edit</el-button>
          <el-button
            type="danger"
            size="small"
            :icon="Delete"
            @click="handleDelete(scope.row)"
            link
          >Delete</el-button>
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

    <!-- Add/Edit Dialog -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="800px" @close="cancel">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Hotel Name" prop="name">
              <el-input v-model="form.name" placeholder="Enter hotel name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Phone" prop="phone">
              <el-input v-model="form.phone" placeholder="Enter phone number" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Email" prop="email">
              <el-input v-model="form.email" placeholder="Enter email" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Total Rooms" prop="totalRooms">
              <el-input-number v-model="form.totalRooms" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="Description" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="Enter hotel description"
          />
        </el-form-item>

        <el-divider content-position="left">Address Information</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Street" prop="address.street">
              <el-input v-model="form.address.street" placeholder="Enter street" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="City" prop="address.city">
              <el-input v-model="form.address.city" placeholder="Enter city" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="State" prop="address.state">
              <el-input v-model="form.address.state" placeholder="Enter state" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Country" prop="address.country">
              <el-input v-model="form.address.country" placeholder="Enter country" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Zip Code" prop="address.zipCode">
              <el-input v-model="form.address.zipCode" placeholder="Enter zip code" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Rating" prop="rating">
              <el-rate v-model="form.rating" show-score />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Latitude" prop="address.coordinates.latitude">
              <el-input-number v-model="form.address.coordinates.latitude" :precision="6" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Longitude" prop="address.coordinates.longitude">
              <el-input-number v-model="form.address.coordinates.longitude" :precision="6" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">Amenities</el-divider>

        <el-form-item label="Amenities" prop="amenities">
          <el-checkbox-group v-model="form.amenities">
            <el-checkbox label="Free WiFi" />
            <el-checkbox label="Swimming Pool" />
            <el-checkbox label="Spa" />
            <el-checkbox label="Gym" />
            <el-checkbox label="Restaurant" />
            <el-checkbox label="Bar" />
            <el-checkbox label="Beach Access" />
            <el-checkbox label="Room Service" />
            <el-checkbox label="Parking" />
            <el-checkbox label="Airport Shuttle" />
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="Status" prop="isActive">
          <el-switch v-model="form.isActive" active-text="Active" inactive-text="Inactive" />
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
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { hotelService } from '@/api/admin'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

// State
const loading = ref(false)
const showSearch = ref(true)
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const hotelList = ref<any[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const selectedIds = ref<string[]>([])

const queryFormRef = ref<FormInstance>()
const formRef = ref<FormInstance>()

// Query params
const queryParams = reactive({
  page: 1,
  limit: 10,
  name: '',
  city: '',
  isActive: null as boolean | null
})

// Form data
const form = reactive({
  _id: '',
  name: '',
  description: '',
  address: {
    street: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    coordinates: {
      latitude: 0,
      longitude: 0
    }
  },
  phone: '',
  email: '',
  amenities: [] as string[],
  rating: 0,
  totalRooms: 0,
  isActive: true
})

// Form validation rules
const rules = reactive<FormRules>({
  name: [
    { required: true, message: 'Hotel name is required', trigger: 'blur' }
  ],
  description: [
    { required: true, message: 'Description is required', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: 'Phone is required', trigger: 'blur' }
  ],
  email: [
    { required: true, message: 'Email is required', trigger: 'blur' },
    { type: 'email', message: 'Please enter valid email', trigger: 'blur' }
  ],
  'address.street': [
    { required: true, message: 'Street is required', trigger: 'blur' }
  ],
  'address.city': [
    { required: true, message: 'City is required', trigger: 'blur' }
  ],
  'address.country': [
    { required: true, message: 'Country is required', trigger: 'blur' }
  ]
})

// Methods
const getList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      limit: queryParams.limit
    }
    if (queryParams.name) params.name = queryParams.name
    if (queryParams.city) params.city = queryParams.city
    if (queryParams.isActive !== null) params.isActive = queryParams.isActive

    const response = await hotelService.getAll(params)
    hotelList.value = response.hotels || []
    total.value = response.pagination?.total || 0
  } catch (error) {
    ElMessage.error('Failed to load hotels')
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

const handleAdd = () => {
  resetForm()
  dialogTitle.value = 'Add Hotel'
  dialogVisible.value = true
}

const handleUpdate = (row?: any) => {
  resetForm()
  const id = row?._id || selectedIds.value[0]
  hotelService.getById(id).then(res => {
    Object.assign(form, res)
    dialogTitle.value = 'Edit Hotel'
    dialogVisible.value = true
  }).catch(() => {
    ElMessage.error('Failed to load hotel data')
  })
}

const handleDelete = (row?: any) => {
  const ids = row?._id ? [row._id] : selectedIds.value
  ElMessageBox.confirm(
    'Are you sure you want to delete the selected hotel(s)?',
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    const promises = ids.map(id => hotelService.delete(id))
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
      if (form._id) {
        await hotelService.update(form._id, form)
        ElMessage.success('Updated successfully')
      } else {
        await hotelService.create(form)
        ElMessage.success('Created successfully')
      }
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
    name: '',
    description: '',
    address: {
      street: '',
      city: '',
      state: '',
      country: '',
      zipCode: '',
      coordinates: {
        latitude: 0,
        longitude: 0
      }
    },
    phone: '',
    email: '',
    amenities: [],
    rating: 0,
    totalRooms: 0,
    isActive: true
  })
  formRef.value?.resetFields()
}

// Lifecycle
onMounted(() => {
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
