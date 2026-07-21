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
      <el-form-item label="Email" prop="email">
        <el-input
          v-model="queryParams.email"
          placeholder="Enter email"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="Role" prop="role">
        <el-select v-model="queryParams.role" placeholder="Select role" clearable>
          <el-option label="Customer" value="customer" />
          <el-option label="Hotel Manager" value="hotel_manager" />
          <el-option label="Admin" value="admin" />
        </el-select>
      </el-form-item>
      <el-form-item label="Status" prop="status">
        <el-select v-model="queryParams.status" placeholder="Select status" clearable>
          <el-option label="Normal" value="0" />
          <el-option label="Disabled" value="1" />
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

    <el-table v-loading="loading" :data="userList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="User ID" align="center" prop="userId" width="100" />
      <el-table-column label="Username" align="center" prop="userName" min-width="120" />
      <el-table-column label="Nick Name" align="center" prop="nickName" min-width="120" />
      <el-table-column label="Full Name" align="center" min-width="150">
        <template #default="scope">
          {{ scope.row.firstName }} {{ scope.row.lastName }}
        </template>
      </el-table-column>
      <el-table-column label="Email" align="center" prop="email" min-width="180" show-overflow-tooltip />
      <el-table-column label="Phone" align="center" prop="phone" width="130" />
      <el-table-column label="Role" align="center" prop="role" width="130">
        <template #default="scope">
          <el-tag :type="getRoleTag(scope.row.role)">
            {{ formatRole(scope.row.role) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Status" align="center" prop="status" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === '0' ? 'success' : 'danger'">
            {{ scope.row.status === '0' ? 'Normal' : 'Disabled' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Last Login" align="center" prop="loginDate" width="160">
        <template #default="scope">
          {{ scope.row.loginDate ? formatDateTime(scope.row.loginDate) : 'Never' }}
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

    <!-- View Dialog -->
    <el-dialog title="User Details" v-model="viewDialogVisible" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="User ID">{{ viewData.userId }}</el-descriptions-item>
        <el-descriptions-item label="Username">{{ viewData.userName }}</el-descriptions-item>
        <el-descriptions-item label="Nick Name">{{ viewData.nickName }}</el-descriptions-item>
        <el-descriptions-item label="Email">{{ viewData.email }}</el-descriptions-item>
        <el-descriptions-item label="First Name">{{ viewData.firstName }}</el-descriptions-item>
        <el-descriptions-item label="Last Name">{{ viewData.lastName }}</el-descriptions-item>
        <el-descriptions-item label="Phone">{{ viewData.phone }}</el-descriptions-item>
        <el-descriptions-item label="Sex">
          {{ viewData.sex === '0' ? 'Male' : viewData.sex === '1' ? 'Female' : 'Unknown' }}
        </el-descriptions-item>
        <el-descriptions-item label="Role">
          <el-tag :type="getRoleTag(viewData.role)">
            {{ formatRole(viewData.role) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="Status">
          <el-tag :type="viewData.status === '0' ? 'success' : 'danger'">
            {{ viewData.status === '0' ? 'Normal' : 'Disabled' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="Last Login IP">{{ viewData.loginIp || 'N/A' }}</el-descriptions-item>
        <el-descriptions-item label="Last Login Date">
          {{ viewData.loginDate ? formatDateTime(viewData.loginDate) : 'Never' }}
        </el-descriptions-item>
        <el-descriptions-item label="Created At">
          {{ formatDateTime(viewData.createdAt) }}
        </el-descriptions-item>
        <el-descriptions-item label="Updated At">
          {{ formatDateTime(viewData.updatedAt) }}
        </el-descriptions-item>
        <el-descriptions-item label="Permissions" :span="2" v-if="viewData.permissions && viewData.permissions.length">
          <el-tag v-for="perm in viewData.permissions" :key="perm" style="margin-right: 5px;">
            {{ perm }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewDialogVisible = false">Close</el-button>
      </template>
    </el-dialog>

    <!-- Edit Dialog -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="700px" @close="cancel">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Username" prop="userName">
              <el-input v-model="form.userName" placeholder="Enter username" :disabled="!!form._id" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Nick Name" prop="nickName">
              <el-input v-model="form.nickName" placeholder="Enter nickname" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="First Name" prop="firstName">
              <el-input v-model="form.firstName" placeholder="Enter first name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Last Name" prop="lastName">
              <el-input v-model="form.lastName" placeholder="Enter last name" />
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
            <el-form-item label="Phone" prop="phone">
              <el-input v-model="form.phone" placeholder="Enter phone" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Sex" prop="sex">
              <el-select v-model="form.sex" placeholder="Select sex" style="width: 100%">
                <el-option label="Male" value="0" />
                <el-option label="Female" value="1" />
                <el-option label="Unknown" value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Role" prop="role">
              <el-select v-model="form.role" placeholder="Select role" style="width: 100%">
                <el-option label="Customer" value="customer" />
                <el-option label="Hotel Manager" value="hotel_manager" />
                <el-option label="Admin" value="admin" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Status" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio label="0">Normal</el-radio>
                <el-radio label="1">Disabled</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.role === 'admin'">
            <el-form-item label="Admin Flag" prop="admin">
              <el-switch v-model="form.admin" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="Avatar URL" prop="avatar">
          <el-input v-model="form.avatar" placeholder="Enter avatar URL (optional)" />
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
import { Search, Refresh, Edit, Delete, View } from '@element-plus/icons-vue'
import { userService } from '@/api/admin'

// State
const loading = ref(false)
const showSearch = ref(true)
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const userList = ref<any[]>([])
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
  userName: '',
  email: '',
  role: '',
  status: ''
})

// Form data
const form = reactive({
  _id: '',
  userName: '',
  nickName: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  avatar: '',
  sex: '2',
  role: 'customer',
  admin: false,
  status: '0'
})

// Form validation rules
const rules = reactive<FormRules>({
  userName: [
    { required: true, message: 'Username is required', trigger: 'blur' }
  ],
  firstName: [
    { required: true, message: 'First name is required', trigger: 'blur' }
  ],
  lastName: [
    { required: true, message: 'Last name is required', trigger: 'blur' }
  ],
  email: [
    { required: true, message: 'Email is required', trigger: 'blur' },
    { type: 'email', message: 'Please enter valid email', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: 'Phone is required', trigger: 'blur' }
  ],
  role: [
    { required: true, message: 'Role is required', trigger: 'change' }
  ]
})

// Helper methods
const getRoleTag = (role: string) => {
  const tagMap: any = {
    customer: '',
    hotel_manager: 'warning',
    admin: 'danger'
  }
  return tagMap[role] || ''
}

const formatRole = (role: string) => {
  const roleMap: any = {
    customer: 'Customer',
    hotel_manager: 'Hotel Manager',
    admin: 'Admin'
  }
  return roleMap[role] || role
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
const getList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      limit: queryParams.limit
    }
    if (queryParams.userName) params.userName = queryParams.userName
    if (queryParams.email) params.email = queryParams.email
    if (queryParams.role) params.role = queryParams.role
    if (queryParams.status) params.status = queryParams.status

    const response = await userService.getAll(params)
    userList.value = response.users || []
    total.value = response.pagination?.total || 0
  } catch (error) {
    ElMessage.error('Failed to load users')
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
  userService.getById(id).then(res => {
    Object.assign(form, {
      _id: res._id,
      userName: res.userName,
      nickName: res.nickName,
      firstName: res.firstName,
      lastName: res.lastName,
      email: res.email,
      phone: res.phone,
      avatar: res.avatar || '',
      sex: res.sex || '2',
      role: res.role,
      admin: res.admin || false,
      status: res.status || '0'
    })
    dialogTitle.value = 'Edit User'
    dialogVisible.value = true
  }).catch(() => {
    ElMessage.error('Failed to load user data')
  })
}

const handleDelete = (row?: any) => {
  const ids = row?._id ? [row._id] : selectedIds.value
  ElMessageBox.confirm(
    'Are you sure you want to delete the selected user(s)?',
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    const promises = ids.map(id => userService.delete(id))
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
      await userService.update(form._id, form)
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
    userName: '',
    nickName: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    avatar: '',
    sex: '2',
    role: 'customer',
    admin: false,
    status: '0'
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
