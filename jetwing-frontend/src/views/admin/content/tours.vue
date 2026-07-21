<template>
  <div class="wrap">
    <div class="head">
      <h2>Tours (mock / editable)</h2>
      <el-button type="primary" @click="openNew">Add tour</el-button>
    </div>
    <p class="hint">Local CRUD now → later <code>/api/admin/tours</code></p>

    <el-table :data="content.tours" stripe>
      <el-table-column prop="title" label="Title" min-width="180" />
      <el-table-column prop="days" label="Days" width="80" />
      <el-table-column prop="priceFrom" label="From LKR" width="120" />
      <el-table-column prop="category" label="Category" width="120" />
      <el-table-column prop="isActive" label="Active" width="90">
        <template #default="{ row }">
          <el-tag :type="row.isActive ? 'success' : 'info'">{{ row.isActive ? 'Yes' : 'No' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Actions" width="160">
        <template #default="{ row }">
          <el-button link type="primary" @click="edit(row)">Edit</el-button>
          <el-button link type="danger" @click="remove(row._id)">Delete</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="visible" :title="form._id ? 'Edit tour' : 'New tour'" width="520px">
      <el-form label-position="top">
        <el-form-item label="Title"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="Slug"><el-input v-model="form.slug" /></el-form-item>
        <el-form-item label="Days"><el-input-number v-model="form.days" :min="1" /></el-form-item>
        <el-form-item label="Price from"><el-input-number v-model="form.priceFrom" :min="0" /></el-form-item>
        <el-form-item label="Category"><el-input v-model="form.category" /></el-form-item>
        <el-form-item label="Summary"><el-input v-model="form.summary" type="textarea" /></el-form-item>
        <el-form-item label="Description"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="Image URL"><el-input v-model="form.image" /></el-form-item>
        <el-form-item label="Active"><el-switch v-model="form.isActive" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="visible = false">Cancel</el-button>
        <el-button type="primary" @click="save">Save</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useContentStore } from '@/stores/content'
import type { Tour } from '@/data/mock'

const content = useContentStore()
const visible = ref(false)
const form = reactive<Tour>({
  _id: '',
  title: '',
  slug: '',
  days: 7,
  priceFrom: 100000,
  category: 'Culture',
  summary: '',
  description: '',
  image: '',
  highlights: [],
  destinations: [],
  isActive: true,
})

function openNew() {
  Object.assign(form, {
    _id: `tour-${Date.now()}`,
    title: '',
    slug: '',
    days: 7,
    priceFrom: 100000,
    category: 'Culture',
    summary: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    highlights: [],
    destinations: [],
    isActive: true,
  })
  visible.value = true
}

function edit(row: Tour) {
  // Never structuredClone Vue reactive rows — use plain JSON clone
  Object.assign(form, JSON.parse(JSON.stringify(row)))
  visible.value = true
}

function save() {
  if (!form.title || !form.slug) {
    ElMessage.warning('Title and slug required')
    return
  }
  content.upsertTour({ ...form })
  visible.value = false
  ElMessage.success('Tour saved')
}

function remove(id: string) {
  content.deleteTour(id)
  ElMessage.success('Deleted')
}
</script>

<style scoped>
.wrap {
  padding: 8px;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.hint {
  color: #666;
  margin: 0.5rem 0 1rem;
}
</style>
