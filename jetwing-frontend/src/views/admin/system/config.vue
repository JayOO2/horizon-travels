<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="Config Key" prop="configKey">
        <el-input
          v-model="queryParams.configKey"
          placeholder="Enter config key"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="Config Name" prop="configName">
        <el-input
          v-model="queryParams.configName"
          placeholder="Enter config name"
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
          type="primary"
          plain
          :icon="Plus"
          @click="handleAdd"
        >Add Config</el-button>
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
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          :icon="RefreshRight"
          @click="handleRefreshCache"
        >Refresh Cache</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          :icon="Delete"
          @click="handleClearCache"
        >Clear Cache</el-button>
      </el-col>
      <el-col :span="1.5" style="margin-left: auto;">
        <el-button circle :icon="Search" @click="showSearch = !showSearch" />
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="configList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="Config ID" align="center" prop="configId" width="100" />
      <el-table-column label="Config Name" align="center" prop="configName" min-width="180" />
      <el-table-column label="Config Key" align="center" prop="configKey" min-width="200" show-overflow-tooltip />
      <el-table-column label="Config Value" align="center" prop="configValue" min-width="180" show-overflow-tooltip />
      <el-table-column label="System Built-in" align="center" prop="configType" width="120">
        <template #default="scope">
          <el-tag :type="scope.row.configType === 'Y' ? 'danger' : 'success'">
            {{ scope.row.configType === 'Y' ? 'Yes' : 'No' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Created At" align="center" prop="createTime" width="160">
        <template #default="scope">
          {{ formatDateTime(scope.row.createTime) }}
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
            :disabled="scope.row.configType === 'Y'"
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
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="700px" @close="cancel">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="140px">
        <el-form-item label="Config Name" prop="configName">
          <el-input v-model="form.configName" placeholder="Enter config name" />
        </el-form-item>

        <el-form-item label="Config Key" prop="configKey">
          <el-input 
            v-model="form.configKey" 
            placeholder="Enter config key (e.g., sys.user.maxAge)" 
            :disabled="!!form._id"
          />
        </el-form-item>

        <el-form-item label="Config Value" prop="configValue">
          <el-input
            v-model="form.configValue"
            type="textarea"
            :rows="3"
            placeholder="Enter config value"
          />
        </el-form-item>

        <el-form-item label="System Built-in" prop="configType">
          <el-radio-group v-model="form.configType" :disabled="!!form._id">
            <el-radio label="Y">Yes</el-radio>
            <el-radio label="N">No</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="Remark" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="2"
            placeholder="Enter remark (optional)"
          />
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
import { Search, Refresh, Plus, Edit, Delete, RefreshRight } from '@element-plus/icons-vue'
import api from '@/services/api'

// State
const loading = ref(false)
const showSearch = ref(true)
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const configList = ref<any[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const selectedIds = ref<string[]>([])

const queryFormRef = ref<FormInstance>()
const formRef = ref<FormInstance>()

// Query params
const queryParams = reactive({
  page: 1,
  limit: 10,
  configKey: '',
  configName: ''
})

// Form data
const form = reactive({
  _id: '',
  configName: '',
  configKey: '',
  configValue: '',
  configType: 'N',
  remark: ''
})

// Form validation rules
const rules = reactive<FormRules>({
  configName: [
    { required: true, message: 'Config name is required', trigger: 'blur' }
  ],
  configKey: [
    { required: true, message: 'Config key is required', trigger: 'blur' }
  ],
  configValue: [
    { required: true, message: 'Config value is required', trigger: 'blur' }
  ]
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

// Methods
const getList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      limit: queryParams.limit
    }
    if (queryParams.configKey) params.configKey = queryParams.configKey
    if (queryParams.configName) params.configName = queryParams.configName

    const response = await api.get('/system/config', { params })
    configList.value = response.data.configs || []
    total.value = response.data.pagination?.total || 0
  } catch (error) {
    ElMessage.error('Failed to load configs')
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
  dialogTitle.value = 'Add Config'
  dialogVisible.value = true
}

const handleUpdate = (row?: any) => {
  resetForm()
  const id = row?._id || selectedIds.value[0]
  const config = configList.value.find(c => c._id === id)
  if (config) {
    Object.assign(form, {
      _id: config._id,
      configName: config.configName,
      configKey: config.configKey,
      configValue: config.configValue,
      configType: config.configType || 'N',
      remark: config.remark || ''
    })
    dialogTitle.value = 'Edit Config'
    dialogVisible.value = true
  }
}

const handleDelete = (row?: any) => {
  const ids = row?._id ? [row._id] : selectedIds.value
  const configs = configList.value.filter(c => ids.includes(c._id))
  
  if (configs.some(c => c.configType === 'Y')) {
    ElMessage.warning('Cannot delete system built-in configs')
    return
  }

  ElMessageBox.confirm(
    'Are you sure you want to delete the selected config(s)?',
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(async () => {
    const promises = ids.map(id => {
      const config = configList.value.find(c => c._id === id)
      return api.delete(`/system/config/${config?.configKey}`)
    })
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

const handleRefreshCache = () => {
  api.post('/system/config/refresh')
    .then(() => {
      ElMessage.success('Cache refreshed successfully')
    })
    .catch(() => {
      ElMessage.error('Failed to refresh cache')
    })
}

const handleClearCache = () => {
  ElMessageBox.confirm(
    'Are you sure you want to clear all config cache?',
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    return api.post('/system/config/clear')
  }).then(() => {
    ElMessage.success('Cache cleared successfully')
  }).catch(() => {})
}

const submitForm = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return

    try {
      await api.post('/system/config', {
        configName: form.configName,
        configKey: form.configKey,
        configValue: form.configValue,
        configType: form.configType,
        remark: form.remark
      })
      ElMessage.success(form._id ? 'Updated successfully' : 'Created successfully')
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
    configName: '',
    configKey: '',
    configValue: '',
    configType: 'N',
    remark: ''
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
