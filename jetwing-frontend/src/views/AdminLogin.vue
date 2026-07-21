<template>
  <div class="admin-login-container">
    <div class="admin-login-box">
      <div class="login-header">
        <div class="logo">
          <el-icon :size="48" color="#0b3d2e"><House /></el-icon>
        </div>
        <h1>Super Admin</h1>
        <p>Single owner account — members cannot access this panel</p>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @keyup.enter="handleLogin"
      >
        <el-form-item prop="email">
          <el-input v-model="loginForm.email" placeholder="Superadmin email" :prefix-icon="User" size="large" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="Password"
            :prefix-icon="Lock"
            size="large"
            show-password
          />
        </el-form-item>
        <el-form-item>
          <el-button :loading="loading" type="primary" size="large" style="width: 100%" @click="handleLogin">
            Super Admin Login
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-footer">
        <el-link type="primary" @click="$router.push('/')">← Back to website</el-link>
        <p class="member-hint">
          Members: <router-link to="/login">Member login</router-link> ·
          <router-link to="/register">Register</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { User, Lock, House } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { SUPERADMIN } from '@/config/superadmin'

const router = useRouter()
const authStore = useAuthStore()
const loginFormRef = ref<FormInstance>()
const loading = ref(false)

const loginForm = reactive({
  email: SUPERADMIN.email,
  password: '',
})

const loginRules = reactive<FormRules>({
  email: [{ required: true, message: 'Email required', trigger: 'blur' }],
  password: [{ required: true, message: 'Password required', trigger: 'blur' }],
})

const handleLogin = async () => {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      await authStore.adminLogin(loginForm.email, loginForm.password)
      ElMessage.success('Welcome, Super Admin')
      router.push('/admin/dashboard')
    } catch {
      /* toast */
    } finally {
      loading.value = false
    }
  })
}
</script>

<style scoped>
.admin-login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0b3d2e 0%, #1a5c45 50%, #0b3d2e 100%);
  padding: 20px;
}
.admin-login-box {
  width: 100%;
  max-width: 450px;
  background: #fff;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}
.login-header {
  text-align: center;
  margin-bottom: 32px;
}
.login-header h1 {
  margin: 0 0 8px;
  font-size: 26px;
}
.login-header p {
  margin: 0;
  color: #666;
  font-size: 13px;
}
.login-footer {
  text-align: center;
  margin-top: 16px;
}
.member-hint {
  margin-top: 12px;
  font-size: 13px;
  color: #666;
}
.member-hint a {
  color: #0b3d2e;
  font-weight: 600;
}
</style>
