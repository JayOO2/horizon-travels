<template>
  <PublicLayout>
    <div class="page">
      <div class="card">
        <h1>Member registration</h1>
        <p class="sub">
          Enter the <strong>invite code of your agent</strong> to register.
          After signup, Super Admin must verify you before you can login and earn.
        </p>

        <form @submit.prevent="handleRegister">
          <div class="row">
            <label>
              First name *
              <input v-model="form.firstName" required placeholder="First name" />
            </label>
            <label>
              Last name *
              <input v-model="form.lastName" required placeholder="Last name" />
            </label>
          </div>
          <label>
            Email *
            <input v-model="form.email" type="email" required placeholder="you@email.com" />
          </label>
          <label>
            Phone *
            <input v-model="form.phone" required placeholder="+94 7X XXX XXXX" />
          </label>
          <label>
            Password *
            <input
              v-model="form.password"
              type="password"
              required
              minlength="6"
              pattern="(?=.*[A-Za-z])(?=.*[0-9]).{6,}"
              title="Minimum 6 characters, must include letters and numbers"
              placeholder="Min 6 chars, letters + numbers"
            />
            <small class="pw-hint">Minimum 6 characters, must include letters and numbers (e.g. pass12)</small>
          </label>
          <label>
            Invite code of your agent *
            <input
              v-model="form.inviteCode"
              required
              placeholder="Enter invite code of your agent"
              autocomplete="off"
            />
          </label>
          <button class="btn" type="submit" :disabled="authStore.loading">
            {{ authStore.loading ? 'Submitting…' : 'Register' }}
          </button>
        </form>

        <div v-if="done" class="success-box">
          <strong>Registration received.</strong>
          <p v-if="assignedMemberId">
            Your Member ID: <strong class="mid">{{ assignedMemberId }}</strong>
            <br />
            <small>Save this ID — used for identification in the system.</small>
          </p>
          <p>
            Your account is <em>pending verification</em>.
            You cannot login until Super Admin confirms you are a real member and grants access.
          </p>
          <router-link to="/login">Go to login</router-link>
        </div>

        <p class="footer">
          Already verified?
          <router-link to="/login">Login here</router-link>
        </p>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import PublicLayout from '@/components/PublicLayout.vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const done = ref(false)
const assignedMemberId = ref('')

const form = reactive({
  inviteCode: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
})

const handleRegister = async () => {
  const pw = form.password
  if (pw.length < 6 || !/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) {
    alert('Password must be at least 6 characters and include letters and numbers')
    return
  }
  try {
    const res = await authStore.register(form)
    assignedMemberId.value = res?.memberId || ''
    done.value = true
    form.password = ''
  } catch {
    /* toast shown */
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
  width: min(480px, 92%);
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
  line-height: 1.5;
  font-size: 0.95rem;
}
form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}
.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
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
.pw-hint {
  font-weight: 400;
  font-size: 0.8rem;
  color: #888;
}
.btn {
  border: none;
  background: #0b3d2e;
  color: #fff;
  border-radius: 999px;
  padding: 0.8rem 1rem;
  font-weight: 600;
  cursor: pointer;
}
.btn:disabled {
  opacity: 0.6;
}
.success-box {
  margin-top: 1.25rem;
  padding: 1rem;
  background: #f3f8f5;
  border-radius: 12px;
  color: #0b3d2e;
}
.success-box p {
  margin: 0.5rem 0;
  font-size: 0.92rem;
  line-height: 1.45;
}
.success-box a {
  font-weight: 700;
  color: #0b3d2e;
}
.mid {
  font-family: ui-monospace, monospace;
  letter-spacing: 0.04em;
  font-size: 1.1em;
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
@media (max-width: 520px) {
  .row {
    grid-template-columns: 1fr;
  }
}
</style>
