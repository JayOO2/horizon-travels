<template>
  <div class="wrap">
    <div class="head">
      <div>
        <h2>Advertisements</h2>
        <p class="hint">
          Add / edit ads for members. Up to <strong>8 photos</strong>, description,
          and price as <strong>per room</strong> or <strong>per day</strong> (LKR).
        </p>
      </div>
      <el-button type="primary" @click="openNew">Add advertisement</el-button>
    </div>

    <el-table :data="content.offers" stripe empty-text="No ads yet">
      <el-table-column label="Cover" width="90">
        <template #default="{ row }">
          <img v-if="row.image" :src="row.image" class="thumb" alt="" />
        </template>
      </el-table-column>
      <el-table-column prop="title" label="Title" min-width="160" />
      <el-table-column label="Price (LKR)" width="160">
        <template #default="{ row }">
          {{ formatLkr(row.priceFrom) }}
          <small>/ {{ unitLabel(row.priceUnit) }}</small>
        </template>
      </el-table-column>
      <el-table-column label="Photos" width="80">
        <template #default="{ row }">{{ (row.images || []).length }}/8</template>
      </el-table-column>
      <el-table-column prop="isActive" label="Active" width="90">
        <template #default="{ row }">
          <el-tag :type="row.isActive ? 'success' : 'info'">
            {{ row.isActive ? 'Yes' : 'No' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Actions" width="160">
        <template #default="{ row }">
          <el-button link type="primary" @click="edit(row)">Edit</el-button>
          <el-button link type="danger" @click="remove(row._id)">Delete</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="visible"
      :title="isEdit ? 'Edit advertisement' : 'New advertisement'"
      width="640px"
      destroy-on-close
    >
      <el-form label-position="top">
        <el-form-item label="Title" required>
          <el-input v-model="form.title" placeholder="Ad title" />
        </el-form-item>
        <el-form-item label="Short label / badge">
          <el-input v-model="form.discountLabel" placeholder="e.g. Special, Save 10%" />
        </el-form-item>
        <el-form-item label="Summary (short)">
          <el-input v-model="form.summary" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="Description (full)" required>
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="Full description for members"
          />
        </el-form-item>
        <el-form-item label="Location (for Google Maps directions)" required>
          <el-input
            v-model="form.location"
            placeholder="e.g. Yala National Park, Sri Lanka / Hotel name, City"
          />
          <small class="muted">Members use this for “Get directions” on each ad.</small>
        </el-form-item>

        <div class="price-row">
          <el-form-item label="Price (LKR)" required class="grow">
            <el-input-number v-model="form.priceFrom" :min="0" :step="1000" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Price unit" required class="grow">
            <el-select v-model="form.priceUnit" style="width: 100%">
              <el-option label="Per room" value="per_room" />
              <el-option label="Per day" value="per_day" />
            </el-select>
          </el-form-item>
        </div>

        <el-form-item label="Photos (max 8)">
          <div class="photos">
            <div v-for="(img, idx) in form.images" :key="idx" class="photo">
              <img :src="img" alt="" />
              <el-button size="small" type="danger" link @click="removePhoto(idx)">Remove</el-button>
            </div>
          </div>
          <div class="photo-actions">
            <el-input
              v-model="urlDraft"
              placeholder="Or paste image URL"
              style="max-width: 360px"
            />
            <el-button @click="addUrl" :disabled="form.images.length >= 8">Add URL</el-button>
            <el-upload
              :show-file-list="false"
              accept="image/*"
              :disabled="form.images.length >= 8"
              :http-request="onUpload"
            >
              <el-button type="primary" plain :disabled="form.images.length >= 8">
                Upload photo
              </el-button>
            </el-upload>
          </div>
          <small class="muted">{{ form.images.length }}/8 photos</small>
        </el-form-item>

        <el-form-item label="Active">
          <el-switch v-model="form.isActive" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="visible = false">Cancel</el-button>
        <el-button type="primary" @click="save">Save ad</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { UploadRequestOptions } from 'element-plus'
import { useContentStore } from '@/stores/content'
import type { AdPriceUnit, Offer } from '@/data/mock'
import { formatLkr } from '@/utils/money'

const content = useContentStore()
const visible = ref(false)
const isEdit = ref(false)
const urlDraft = ref('')
const loading = ref(false)

async function loadFromApi() {
  loading.value = true
  try {
    await content.fetchOffersFromApi(true)
  } catch (e) {
    ElMessage.error('Could not load ads from MongoDB API')
  } finally {
    loading.value = false
  }
}
loadFromApi()

const form = reactive({
  _id: '',
  title: '',
  discountLabel: '',
  priceFrom: 50000,
  priceUnit: 'per_day' as AdPriceUnit,
  summary: '',
  description: '',
  location: '',
  image: '',
  images: [] as string[],
  isActive: true,
  body: '',
})

function unitLabel(u: AdPriceUnit | undefined) {
  return u === 'per_room' ? 'room' : 'day'
}

function resetForm() {
  Object.assign(form, {
    _id: `offer-${Date.now()}`,
    title: '',
    discountLabel: 'New',
    priceFrom: 50000,
    priceUnit: 'per_day' as AdPriceUnit,
    summary: '',
    description: '',
    location: '',
    image: '',
    images: [] as string[],
    isActive: true,
    body: '',
  })
  urlDraft.value = ''
}

function openNew() {
  isEdit.value = false
  resetForm()
  visible.value = true
}

function edit(row: Offer) {
  isEdit.value = true
  const images = (row.images?.length ? row.images : row.image ? [row.image] : []).slice(0, 8)
  Object.assign(form, {
    _id: row._id,
    title: row.title,
    discountLabel: row.discountLabel,
    priceFrom: row.priceFrom,
    priceUnit: row.priceUnit || 'per_day',
    summary: row.summary,
    description: row.description || row.body || '',
    location: row.location || `${row.title}, Sri Lanka`,
    image: row.image || images[0] || '',
    images: [...images],
    isActive: row.isActive,
    body: row.body || '',
  })
  urlDraft.value = ''
  visible.value = true
}

function removePhoto(idx: number) {
  form.images.splice(idx, 1)
}

function addUrl() {
  const u = urlDraft.value.trim()
  if (!u) return
  if (form.images.length >= 8) {
    ElMessage.warning('Maximum 8 photos')
    return
  }
  form.images.push(u)
  urlDraft.value = ''
}

function onUpload(options: UploadRequestOptions) {
  const file = options.file as File
  if (form.images.length >= 8) {
    ElMessage.warning('Maximum 8 photos')
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    const data = String(reader.result || '')
    if (data) form.images.push(data)
    options.onSuccess?.(data as never)
  }
  reader.onerror = () => options.onError?.(new Error('read failed') as never)
  reader.readAsDataURL(file)
}

async function save() {
  if (!form.title.trim() || !form.description.trim()) {
    ElMessage.warning('Title and description are required')
    return
  }
  if (form.priceFrom < 0) {
    ElMessage.warning('Price must be valid')
    return
  }
  const images = form.images.slice(0, 8)
  const payload = {
    title: form.title.trim(),
    discountLabel: form.discountLabel.trim() || 'Offer',
    priceFrom: form.priceFrom,
    priceUnit: form.priceUnit,
    summary: form.summary.trim() || form.description.slice(0, 120),
    description: form.description.trim(),
    location: form.location.trim() || `${form.title.trim()}, Sri Lanka`,
    image: images[0] || form.image || '',
    images,
    isActive: form.isActive,
  }
  try {
    if (isEdit.value && form._id) {
      await content.saveOfferApi(form._id, payload)
    } else {
      await content.createOfferApi(payload)
    }
    visible.value = false
    ElMessage.success('Advertisement saved to MongoDB (LKR)')
  } catch {
    ElMessage.error('Save failed — is API running on :5000?')
  }
}

async function remove(id: string) {
  try {
    await content.deleteOfferApi(id)
    ElMessage.success('Deleted from MongoDB')
  } catch {
    ElMessage.error('Delete failed')
  }
}
</script>

<style scoped>
.wrap {
  padding: 8px;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}
.hint {
  color: #666;
  margin: 0.35rem 0 0;
  max-width: 520px;
}
.thumb {
  width: 56px;
  height: 40px;
  object-fit: cover;
  border-radius: 6px;
}
.price-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.grow {
  margin-bottom: 12px;
}
.photos {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
}
.photo {
  width: 96px;
  text-align: center;
}
.photo img {
  width: 96px;
  height: 72px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #eee;
  display: block;
  margin-bottom: 4px;
}
.photo-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.muted {
  color: #888;
}
small {
  color: #888;
}
</style>
