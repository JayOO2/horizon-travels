<template>
  <div class="admin-setup-container">
    <div class="setup-box">
      <div class="setup-header">
        <el-icon :size="64" color="#409EFF"><Setting /></el-icon>
        <h1>Admin Account Setup</h1>
        <p>Create your first admin account to manage the Jetwing Hotel platform</p>
      </div>

      <el-form
        ref="setupFormRef"
        :model="setupForm"
        :rules="setupRules"
        class="setup-form"
        label-position="top"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="First Name" prop="firstName">
              <el-input v-model="setupForm.firstName" placeholder="Enter first name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Last Name" prop="lastName">
              <el-input v-model="setupForm.lastName" placeholder="Enter last name" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="Email Address" prop="email">
          <el-input v-model="setupForm.email" placeholder="admin@example.com" />
        </el-form-item>

        <el-form-item label="Phone Number" prop="phone">
          <el-input v-model="setupForm.phone" placeholder="+94 XXX XXX XXX" />
        </el-form-item>

        <el-form-item label="Password" prop="password">
          <el-input
            v-model="setupForm.password"
            type="password"
            placeholder="At least 6 characters"
            show-password
          />
        </el-form-item>

        <el-form-item label="Confirm Password" prop="confirmPassword">
          <el-input
            v-model="setupForm.confirmPassword"
            type="password"
            placeholder="Re-enter password"
            show-password
          />
        </el-form-item>

        <el-form-item>
          <el-button
            :loading="loading"
            type="primary"
            size="large"
            style="width: 100%"
            @click="handleSetup"
          >
            Create Admin Account
          </el-button>
        </el-form-item>
      </el-form>

      <div class="setup-footer">
        <el-link type="primary" @click="$router.push('/admin/login')">
          Already have an account? Login →
        </el-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { Setting } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const setupFormRef = ref<FormInstance>()
const loading = ref(false)

const setupForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: ''
})

const validatePasswordMatch = (rule: any, value: any, callback: any) => {
  if (value !== setupForm.password) {
    callback(new Error('Passwords do not match'))
  } else {
    callback()
  }
}

const setupRules = reactive<FormRules>({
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
    { required: true, message: 'Phone number is required', trigger: 'blur' }
  ],
  password: [
    { required: true, message: 'Password is required', trigger: 'blur' },
    { min: 6, message: 'Password must be at least 6 characters', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: 'Please confirm password', trigger: 'blur' },
    { validator: validatePasswordMatch, trigger: 'blur' }
  ]
})

const handleSetup = async () => {
  if (!setupFormRef.value) return

  await setupFormRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
      
      // Register as admin
      await axios.post(`${API_URL}/auth/register`, {
        firstName: setupForm.firstName,
        lastName: setupForm.lastName,
        email: setupForm.email,
        phone: setupForm.phone,
        password: setupForm.password,
        role: 'admin' // Set role as admin
      })

      ElMessage.success('Admin account created successfully! Please login.')
      router.push('/admin/login')
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Setup failed'
      ElMessage.error(message)
    } finally {
      loading.value = false
    }
  })
}
</script>

<style scoped>
.admin-setup-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.setup-box {
  width: 100%;
  max-width: 600px;
  background: #fff;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.setup-header {
  text-align: center;
  margin-bottom: 40px;
}

.setup-header h1 {
  margin: 20px 0 8px;
  font-size: 28px;
  color: #333;
  font-weight: 600;
}

.setup-header p {
  margin: 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.setup-footer {
  text-align: center;
  margin-top: 20px;
}
</style>
