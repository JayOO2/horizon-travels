<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="100px">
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
      <el-form-item label="Room Number" prop="roomNumber">
        <el-input
          v-model="queryParams.roomNumber"
          placeholder="Enter room number"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="Room Type" prop="type">
        <el-select v-model="queryParams.type" placeholder="Select type" clearable>
          <el-option label="Single" value="single" />
          <el-option label="Double" value="double" />
          <el-option label="Suite" value="suite" />
          <el-option label="Deluxe" value="deluxe" />
          <el-option label="Presidential" value="presidential" />
        </el-select>
      </el-form-item>
      <el-form-item label="Status" prop="isAvailable">
        <el-select v-model="queryParams.isAvailable" placeholder="Select status" clearable>
          <el-option label="Available" :value="true" />
          <el-option label="Unavailable" :value="false" />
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
        >Add Room</el-button>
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

    <el-table v-loading="loading" :data="roomList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="ID" align="center" prop="_id" width="100" show-overflow-tooltip />
      <el-table-column label="Hotel" align="center" prop="hotel.name" min-width="150" />
      <el-table-column label="Room Number" align="center" prop="roomNumber" width="120" />
      <el-table-column label="Type" align="center" prop="type" width="120">
        <template #default="scope">
          <el-tag :type="getRoomTypeTag(scope.row.type)">
            {{ formatRoomType(scope.row.type) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Price/Night" align="center" prop="price" width="120">
        <template #default="scope">
          ${{ scope.row.price }}
        </template>
      </el-table-column>
      <el-table-column label="Max Occupancy" align="center" prop="maxOccupancy" width="120" />
      <el-table-column label="Bed Type" align="center" prop="bedType" width="120" />
      <el-table-column label="Size (m²)" align="center" prop="size" width="100" />
      <el-table-column label="Status" align="center" prop="isAvailable" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.isAvailable ? 'success' : 'danger'">
            {{ scope.row.isAvailable ? 'Available' : 'Unavailable' }}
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
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="900px" @close="cancel">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="140px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Hotel" prop="hotel">
              <el-select
                v-model="form.hotel"
                placeholder="Select hotel"
                filterable
                style="width: 100%"
              >
                <el-option
                  v-for="hotel in hotelOptions"
                  :key="hotel._id"
                  :label="hotel.name"
                  :value="hotel._id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Room Number" prop="roomNumber">
              <el-input v-model="form.roomNumber" placeholder="Enter room number" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Room Type" prop="type">
              <el-select v-model="form.type" placeholder="Select type" style="width: 100%">
                <el-option label="Single" value="single" />
                <el-option label="Double" value="double" />
                <el-option label="Suite" value="suite" />
                <el-option label="Deluxe" value="deluxe" />
                <el-option label="Presidential" value="presidential" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Price per Night" prop="price">
              <el-input-number v-model="form.price" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Bed Type" prop="bedType">
              <el-select v-model="form.bedType" placeholder="Select bed type" style="width: 100%">
                <el-option label="Single Bed" value="single" />
                <el-option label="Double Bed" value="double" />
                <el-option label="Queen Bed" value="queen" />
                <el-option label="King Bed" value="king" />
                <el-option label="Twin Beds" value="twin" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Max Occupancy" prop="maxOccupancy">
              <el-input-number v-model="form.maxOccupancy" :min="1" :max="10" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Room Size (m²)" prop="size">
              <el-input-number v-model="form.size" :min="0" :precision="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Status" prop="isAvailable">
              <el-switch v-model="form.isAvailable" active-text="Available" inactive-text="Unavailable" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="Description" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="Enter room description"
          />
        </el-form-item>

        <el-divider content-position="left">Room Amenities</el-divider>

        <el-form-item label="Amenities" prop="amenities">
          <el-checkbox-group v-model="form.amenities">
            <el-checkbox label="Air Conditioning" />
            <el-checkbox label="WiFi" />
            <el-checkbox label="TV" />
            <el-checkbox label="Mini Bar" />
            <el-checkbox label="Safe" />
            <el-checkbox label="Balcony" />
            <el-checkbox label="Sea View" />
            <el-checkbox label="City View" />
            <el-checkbox label="Private Bathroom" />
            <el-checkbox label="Hair Dryer" />
            <el-checkbox label="Coffee Maker" />
            <el-checkbox label="Work Desk" />
          </el-checkbox-group>
        </el-form-item>

        <el-divider content-position="left">Room Images</el-divider>

        <el-form-item label="Image URLs" prop="images">
          <div class="images-container">
            <el-input
              v-for="(image, index) in form.images"
              :key="index"
              v-model="form.images[index]"
              placeholder="Enter image URL"
              style="margin-bottom: 10px"
            >
              <template #append>
                <el-button :icon="Delete" @click="removeImage(index)" />
              </template>
            </el-input>
            <el-button type="primary" :icon="Plus" @click="addImage" plain>Add Image</el-button>
          </div>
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
import { roomService, hotelService } from '@/api/admin'

// State
const loading = ref(false)
const showSearch = ref(true)
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const roomList = ref<any[]>([])
const hotelOptions = ref<any[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const selectedIds = ref<string[]>([])

const queryFormRef = ref<FormInstance>()
const formRef = ref<FormInstance>()

// Query params
const queryParams = reactive({
  page: 1,
  limit: 10,
  hotel: '',
  roomNumber: '',
  type: '',
  isAvailable: null as boolean | null
})

// Form data
const form = reactive({
  _id: '',
  hotel: '',
  roomNumber: '',
  type: 'single',
  description: '',
  price: 0,
  maxOccupancy: 2,
  bedType: 'double',
  size: 25,
  images: [] as string[],
  amenities: [] as string[],
  isAvailable: true
})

// Form validation rules
const rules = reactive<FormRules>({
  hotel: [
    { required: true, message: 'Please select a hotel', trigger: 'change' }
  ],
  roomNumber: [
    { required: true, message: 'Room number is required', trigger: 'blur' }
  ],
  type: [
    { required: true, message: 'Room type is required', trigger: 'change' }
  ],
  description: [
    { required: true, message: 'Description is required', trigger: 'blur' }
  ],
  price: [
    { required: true, message: 'Price is required', trigger: 'blur' }
  ],
  bedType: [
    { required: true, message: 'Bed type is required', trigger: 'change' }
  ],
  maxOccupancy: [
    { required: true, message: 'Max occupancy is required', trigger: 'blur' }
  ],
  size: [
    { required: true, message: 'Room size is required', trigger: 'blur' }
  ]
})

// Helper methods
const getRoomTypeTag = (type: string) => {
  const tagMap: any = {
    single: '',
    double: 'success',
    suite: 'warning',
    deluxe: 'danger',
    presidential: 'danger'
  }
  return tagMap[type] || ''
}

const formatRoomType = (type: string) => {
  return type.charAt(0).toUpperCase() + type.slice(1)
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
    if (queryParams.roomNumber) params.roomNumber = queryParams.roomNumber
    if (queryParams.type) params.type = queryParams.type
    if (queryParams.isAvailable !== null) params.isAvailable = queryParams.isAvailable

    const response = await roomService.getAll(params)
    roomList.value = response.rooms || []
    total.value = response.pagination?.total || 0
  } catch (error) {
    ElMessage.error('Failed to load rooms')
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
  dialogTitle.value = 'Add Room'
  dialogVisible.value = true
}

const handleUpdate = (row?: any) => {
  resetForm()
  const id = row?._id || selectedIds.value[0]
  roomService.getById(id).then(res => {
    Object.assign(form, {
      _id: res._id,
      hotel: res.hotel?._id || res.hotel,
      roomNumber: res.roomNumber,
      type: res.type,
      description: res.description,
      price: res.price,
      maxOccupancy: res.maxOccupancy,
      bedType: res.bedType,
      size: res.size,
      images: res.images || [],
      amenities: res.amenities || [],
      isAvailable: res.isAvailable
    })
    dialogTitle.value = 'Edit Room'
    dialogVisible.value = true
  }).catch(() => {
    ElMessage.error('Failed to load room data')
  })
}

const handleDelete = (row?: any) => {
  const ids = row?._id ? [row._id] : selectedIds.value
  ElMessageBox.confirm(
    'Are you sure you want to delete the selected room(s)?',
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    const promises = ids.map(id => roomService.delete(id))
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

const addImage = () => {
  form.images.push('')
}

const removeImage = (index: number) => {
  form.images.splice(index, 1)
}

const submitForm = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return

    try {
      const submitData = {
        ...form,
        images: form.images.filter(img => img.trim() !== '')
      }

      if (form._id) {
        await roomService.update(form._id, submitData)
        ElMessage.success('Updated successfully')
      } else {
        await roomService.create(submitData)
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
    hotel: '',
    roomNumber: '',
    type: 'single',
    description: '',
    price: 0,
    maxOccupancy: 2,
    bedType: 'double',
    size: 25,
    images: [],
    amenities: [],
    isAvailable: true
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

.images-container {
  width: 100%;
}
</style>
