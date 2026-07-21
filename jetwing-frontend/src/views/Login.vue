<template>
  <PublicLayout>
    <div class="page">
      <div class="card">
        <h1>Member login</h1>
        <p class="sub">
          Only members verified by Super Admin can sign in and earn.
          New? Register with your agent's invite code first.
        </p>

        <form @submit.prevent="handleLogin">
          <label>
            Email
            <input v-model="form.email" type="email" required placeholder="you@email.com" />
          </label>
          <label>
            Password
            <input v-model="form.password" type="password" required placeholder="Your password" minlength="6" />
          </label>
          <button class="btn" type="submit" :disabled="authStore.loading">
            {{ authStore.loading ? 'Signing in…' : 'Login' }}
          </button>
        </form>

        <p class="footer">
          Need an agent invite code?
          <router-link to="/register">Register with agent invite code</router-link>
        </p>
        <p class="demo">
          Demo verified member: member@demo.local / member123
          <br />
          (Pending accounts cannot login until admin verifies)
        </p>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import PublicLayout from '@/components/PublicLayout.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const form = reactive({
  email: '',
  password: '',
})

const handleLogin = async () => {
  try {
    await authStore.login(form.email, form.password)
    const redirect = (route.query.redirect as string) || '/advertisements'
    router.push(redirect)
  } catch {
    /* toast already shown */
  }
}
</script>

<style scoped>
.page {
  padding: 2.5rem 0 3.5rem;
  display: flex;
  justify-content: center;
}
.card {
  width: min(420px, 92%);
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  padding: 1.5rem;
}
h1 {
  font-size: 1.6rem;
  margin-bottom: 0.35rem;
}
.sub {
  color: #666;
  margin-bottom: 1.25rem;
  font-size: 0.95rem;
  line-height: 1.45;
}
form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-weight: 600;
  font-size: 0.9rem;
}
input {
  border: 1px solid #d9d1c4;
  border-radius: 10px;
  padding: 0.7rem 0.85rem;
  font: inherit;
  font-weight: 400;
}
.btn {
  border: none;
  background: #0b3d2e;
  color: #fff;
  border-radius: 999px;
  padding: 0.8rem 1rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 0.25rem;
}
.btn:disabled {
  opacity: 0.6;
}
.footer {
  margin-top: 1.25rem;
  text-align: center;
  color: #555;
}
.footer a {
  color: #0b3d2e;
  font-weight: 700;
}
.demo {
  margin-top: 0.75rem;
  text-align: center;
  font-size: 0.82rem;
  color: #888;
  line-height: 1.4;
}
</style>
