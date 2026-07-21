<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="Dict Type" prop="dictType">
        <el-select
          v-model="queryParams.dictType"
          placeholder="Select dict type"
          clearable
          filterable
          style="width: 200px"
        >
          <el-option
            v-for="type in dictTypes"
            :key="type"
            :label="type"
            :value="type"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="Dict Label" prop="dictLabel">
        <el-input
          v-model="queryParams.dictLabel"
          placeholder="Enter dict label"
          clearable
          @keyup.enter="handleQuery"
        />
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
          type="primary"
          plain
          :icon="Plus"
          @click="handleAdd"
        >Add Entry</el-button>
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

    <el-table v-loading="loading" :data="dictList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="Dict Code" align="center" prop="dictCode" width="100" />
      <el-table-column label="Dict Label" align="center" prop="dictLabel" min-width="150" />
      <el-table-column label="Dict Value" align="center" prop="dictValue" min-width="150" />
      <el-table-column label="Dict Type" align="center" prop="dictType" min-width="180" />
      <el-table-column label="Sort Order" align="center" prop="dictSort" width="100" />
      <el-table-column label="CSS Class" align="center" prop="cssClass" width="120" />
      <el-table-column label="List Class" align="center" prop="listClass" width="120">
        <template #default="scope">
          <el-tag :type="scope.row.listClass || ''">
            {{ scope.row.listClass || 'default' }}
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
      <el-table-column label="Default" align="center" prop="isDefault" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.isDefault === 'Y' ? 'success' : 'info'">
            {{ scope.row.isDefault === 'Y' ? 'Yes' : 'No' }}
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
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="700px" @close="cancel">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="140px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Dict Type" prop="dictType">
              <el-select
                v-model="form.dictType"
                placeholder="Select type"
                filterable
                allow-create
                style="width: 100%"
                :disabled="!!form._id"
              >
                <el-option
                  v-for="type in dictTypes"
                  :key="type"
                  :label="type"
                  :value="type"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Sort Order" prop="dictSort">
              <el-input-number v-model="form.dictSort" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Dict Label" prop="dictLabel">
              <el-input v-model="form.dictLabel" placeholder="Enter label" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Dict Value" prop="dictValue">
              <el-input v-model="form.dictValue" placeholder="Enter value" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="CSS Class" prop="cssClass">
              <el-input v-model="form.cssClass" placeholder="Enter CSS class (optional)" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="List Class" prop="listClass">
              <el-select v-model="form.listClass" placeholder="Select class" style="width: 100%">
                <el-option label="Default" value="default" />
                <el-option label="Primary" value="primary" />
                <el-option label="Success" value="success" />
                <el-option label="Info" value="info" />
                <el-option label="Warning" value="warning" />
                <el-option label="Danger" value="danger" />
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
          <el-col :span="12">
            <el-form-item label="Is Default" prop="isDefault">
              <el-radio-group v-model="form.isDefault">
                <el-radio label="Y">Yes</el-radio>
                <el-radio label="N">No</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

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
const dictList = ref<any[]>([])
const dictTypes = ref<string[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const selectedIds = ref<string[]>([])

const queryFormRef = ref<FormInstance>()
const formRef = ref<FormInstance>()

// Query params
const queryParams = reactive({
  page: 1,
  limit: 10,
  dictType: '',
  dictLabel: '',
  status: ''
})

// Form data
const form = reactive({
  _id: '',
  dictType: '',
  dictLabel: '',
  dictValue: '',
  dictSort: 0,
  cssClass: '',
  listClass: 'default',
  status: '0',
  isDefault: 'N',
  remark: ''
})

// Form validation rules
const rules = reactive<FormRules>({
  dictType: [
    { required: true, message: 'Dict type is required', trigger: 'change' }
  ],
  dictLabel: [
    { required: true, message: 'Dict label is required', trigger: 'blur' }
  ],
  dictValue: [
    { required: true, message: 'Dict value is required', trigger: 'blur' }
  ]
})

// Methods
const loadDictTypes = async () => {
  try {
    const response = await api.get('/system/dict')
    const allDicts = response.data.dictionaries || []
    dictTypes.value = [...new Set(allDicts.map((d: any) => d.dictType))]
  } catch (error) {
    console.error('Failed to load dict types')
  }
}

const getList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      limit: queryParams.limit
    }
    if (queryParams.dictType) params.dictType = queryParams.dictType
    if (queryParams.dictLabel) params.dictLabel = queryParams.dictLabel
    if (queryParams.status) params.status = queryParams.status

    const response = await api.get('/system/dict', { params })
    dictList.value = response.data.dictionaries || []
    total.value = response.data.pagination?.total || 0
  } catch (error) {
    ElMessage.error('Failed to load dictionaries')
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
  dialogTitle.value = 'Add Dictionary Entry'
  dialogVisible.value = true
}

const handleUpdate = (row?: any) => {
  resetForm()
  const id = row?._id || selectedIds.value[0]
  const dict = dictList.value.find(d => d._id === id)
  if (dict) {
    Object.assign(form, {
      _id: dict._id,
      dictType: dict.dictType,
      dictLabel: dict.dictLabel,
      dictValue: dict.dictValue,
      dictSort: dict.dictSort || 0,
      cssClass: dict.cssClass || '',
      listClass: dict.listClass || 'default',
      status: dict.status || '0',
      isDefault: dict.isDefault || 'N',
      remark: dict.remark || ''
    })
    dialogTitle.value = 'Edit Dictionary Entry'
    dialogVisible.value = true
  }
}

const handleDelete = (row?: any) => {
  const ids = row?._id ? [row._id] : selectedIds.value
  ElMessageBox.confirm(
    'Are you sure you want to delete the selected dictionary entry(s)?',
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(async () => {
    const promises = ids.map(id => {
      const dict = dictList.value.find(d => d._id === id)
      return api.delete(`/system/dict/${dict?.dictCode}`)
    })
    return Promise.all(promises)
  }).then(() => {
    ElMessage.success('Deleted successfully')
    getList()
    loadDictTypes()
  }).catch(() => {})
}

const handleSelectionChange = (selection: any[]) => {
  selectedIds.value = selection.map(item => item._id)
  single.value = selection.length !== 1
  multiple.value = selection.length === 0
}

const handleRefreshCache = () => {
  if (queryParams.dictType) {
    api.post(`/system/dict/refresh/${queryParams.dictType}`)
      .then(() => {
        ElMessage.success(`Cache refreshed for ${queryParams.dictType}`)
      })
      .catch(() => {
        ElMessage.error('Failed to refresh cache')
      })
  } else {
    api.post('/system/dict/refresh')
      .then(() => {
        ElMessage.success('All caches refreshed successfully')
      })
      .catch(() => {
        ElMessage.error('Failed to refresh caches')
      })
  }
}

const handleClearCache = () => {
  ElMessageBox.confirm(
    'Are you sure you want to clear all dictionary cache?',
    'Warning',
    {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    return api.post('/system/dict/clear')
  }).then(() => {
    ElMessage.success('Cache cleared successfully')
  }).catch(() => {})
}

const submitForm = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return

    try {
      if (form._id) {
        const dict = dictList.value.find(d => d._id === form._id)
        await api.put(`/system/dict/${dict?.dictCode}`, form)
        ElMessage.success('Updated successfully')
      } else {
        await api.post('/system/dict', form)
        ElMessage.success('Created successfully')
      }
      dialogVisible.value = false
      getList()
      loadDictTypes()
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
    dictType: '',
    dictLabel: '',
    dictValue: '',
    dictSort: 0,
    cssClass: '',
    listClass: 'default',
    status: '0',
    isDefault: 'N',
    remark: ''
  })
  formRef.value?.resetFields()
}

// Lifecycle
onMounted(() => {
  loadDictTypes()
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
