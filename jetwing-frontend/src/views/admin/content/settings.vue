<template>
  <div class="wrap">
    <h2>Site settings</h2>
    <p class="hint">
      Brand & contact — stored locally now. Later this will call Admin API
      <code>PUT /api/admin/settings</code>.
    </p>

    <el-form label-position="top" class="form">
      <el-form-item label="Brand name">
        <el-input v-model="form.brandName" />
      </el-form-item>
      <el-form-item label="Tagline">
        <el-input v-model="form.tagline" />
      </el-form-item>
      <el-form-item label="Phone">
        <el-input v-model="form.phone" />
      </el-form-item>
      <el-form-item label="Email">
        <el-input v-model="form.email" />
      </el-form-item>
      <el-form-item label="Address">
        <el-input v-model="form.address" />
      </el-form-item>
      <el-form-item label="Currency">
        <el-input v-model="form.currency" disabled />
        <small style="color:#888">Site currency is LKR (Sri Lankan Rupees)</small>
      </el-form-item>
      <el-form-item label="Use mock data">
        <el-switch v-model="form.useMockData" />
      </el-form-item>
      <el-button type="primary" @click="save">Save settings</el-button>
      <el-button @click="resetSeed">Reset content seed data</el-button>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useContentStore } from '@/stores/content'
import { getSiteConfig } from '@/config/site'

const content = useContentStore()
const form = reactive({ ...getSiteConfig() })

function save() {
  content.updateSite({ ...form, currency: 'LKR' })
  ElMessage.success('Settings saved (local). Currency: LKR')
}

function resetSeed() {
  content.resetToSeed()
  ElMessage.success('Tours, hotels, destinations reset to demo seed.')
}
</script>

<style scoped>
.wrap {
  padding: 8px;
}
.hint {
  color: #666;
  margin-bottom: 1rem;
  max-width: 640px;
}
.form {
  max-width: 520px;
  background: #fff;
  padding: 1rem;
  border-radius: 8px;
}
code {
  background: #f5f5f5;
  padding: 0 4px;
  border-radius: 4px;
}
</style>
