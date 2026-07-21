import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'
import { showToast } from 'vant'
import { apiError, http } from '@/services/http'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

export type MemberVerifyStatus = 'pending' | 'verified' | 'rejected'

export interface StoredMember {
  id: string
  memberId?: string | null
  firstName: string
  lastName: string
  email: string
  phone: string
  inviteCode: string
  verifyStatus: MemberVerifyStatus
  verifiedAt?: string
  rejectReason?: string
  createdAt: string
}

function persistSession(user: User, token: string) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const loading = ref(false)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isSuperAdmin = computed(() => isAdmin.value)
  const isMember = computed(
    () => isAuthenticated.value && user.value?.role === 'customer'
  )

  function init() {
    const savedToken = localStorage.getItem(TOKEN_KEY)
    const savedUser = localStorage.getItem(USER_KEY)
    if (savedToken && savedUser) {
      try {
        token.value = savedToken
        user.value = JSON.parse(savedUser) as User
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
      }
    }
  }

  async function register(data: {
    firstName: string
    lastName: string
    email: string
    phone: string
    password: string
    inviteCode: string
  }) {
    loading.value = true
    try {
      const { data: res } = await http.post('/auth/register', data)
      showToast({
        message: 'Registered! Wait for Super Admin verification before login.',
        type: 'success',
      })
      return res
    } catch (err) {
      showToast({ message: apiError(err, 'Registration failed'), type: 'fail' })
      throw err
    } finally {
      loading.value = false
    }
  }

  async function login(email: string, password: string) {
    loading.value = true
    try {
      const { data: res } = await http.post('/auth/login', { email, password })
      token.value = res.token
      user.value = res.user
      persistSession(res.user, res.token)
      localStorage.removeItem('is_superadmin')
      showToast({ message: 'Login successful!', type: 'success' })
      return res
    } catch (err) {
      showToast({ message: apiError(err, 'Login failed'), type: 'fail' })
      throw err
    } finally {
      loading.value = false
    }
  }

  async function adminLogin(email: string, password: string) {
    loading.value = true
    try {
      const { data: res } = await http.post('/auth/admin/login', { email, password })
      token.value = res.token
      user.value = res.user
      persistSession(res.user, res.token)
      localStorage.setItem('is_superadmin', '1')
      showToast({ message: 'Welcome, Super Admin', type: 'success' })
      return res
    } catch (err) {
      showToast({ message: apiError(err, 'Admin login failed'), type: 'fail' })
      throw err
    } finally {
      loading.value = false
    }
  }

  async function listMembers(): Promise<StoredMember[]> {
    const { data } = await http.get('/members')
    return data.members || []
  }

  async function verifyMember(memberId: string) {
    await http.post(`/members/${memberId}/verify`)
  }

  async function rejectMember(memberId: string, reason?: string) {
    await http.post(`/members/${memberId}/reject`, { reason })
  }

  async function revokeMemberAccess(memberId: string) {
    await http.post(`/members/${memberId}/revoke`)
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem('is_superadmin')
    showToast({ message: 'Logged out', type: 'success' })
  }

  async function fetchProfile() {
    return user.value
  }

  return {
    user,
    token,
    loading,
    isAuthenticated,
    isAdmin,
    isSuperAdmin,
    isMember,
    init,
    register,
    login,
    adminLogin,
    logout,
    fetchProfile,
    listMembers,
    verifyMember,
    rejectMember,
    revokeMemberAccess,
  }
})
