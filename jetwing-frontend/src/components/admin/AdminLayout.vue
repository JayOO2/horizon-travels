<template>
  <el-container class="admin-container">
    <el-aside :width="isCollapse ? '64px' : '200px'" class="admin-sidebar">
      <div class="logo">
        <h1 v-if="!isCollapse">Super Admin</h1>
        <h1 v-else>SA</h1>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        router
      >
        <el-menu-item index="/admin/dashboard">
          <el-icon><DataAnalysis /></el-icon>
          <template #title>Dashboard</template>
        </el-menu-item>
        <el-sub-menu index="content">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>Content (edit)</span>
          </template>
          <el-menu-item index="/admin/content/tours">Tours</el-menu-item>
          <el-menu-item index="/admin/content/ads">Advertisements</el-menu-item>
          <el-menu-item index="/admin/content/settings">Site settings</el-menu-item>
        </el-sub-menu>
        <el-sub-menu index="hotel">
          <template #title>
            <el-icon><House /></el-icon>
            <span>Hotel Management</span>
          </template>
          <el-menu-item index="/admin/hotel/list">Hotel List</el-menu-item>
        </el-sub-menu>
        <el-sub-menu index="room">
          <template #title>
            <el-icon><Key /></el-icon>
            <span>Room Management</span>
          </template>
          <el-menu-item index="/admin/room/list">Room List</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/admin/booking/list">
          <el-icon><Document /></el-icon>
          <template #title>Bookings</template>
        </el-menu-item>
        <el-menu-item index="/admin/taxi">
          <el-icon><Document /></el-icon>
          <template #title>Taxi bookings</template>
        </el-menu-item>
        <el-menu-item index="/admin/finance/withdrawals">
          <el-icon><Document /></el-icon>
          <template #title>Withdrawals</template>
        </el-menu-item>
        <el-menu-item index="/admin/members">
          <el-icon><User /></el-icon>
          <template #title>Members / Verify</template>
        </el-menu-item>
        <el-menu-item index="/admin/user/list">
          <el-icon><User /></el-icon>
          <template #title>Staff users</template>
        </el-menu-item>
        <el-sub-menu index="system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>System</span>
          </template>
          <el-menu-item index="/admin/content/settings">Brand & settings</el-menu-item>
          <el-menu-item index="/admin/system/config">System Config</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>
    
    <el-container>
      <el-header class="admin-header">
        <div class="header-left">
          <el-icon class="collapse-icon" @click="toggleCollapse">
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-dropdown">
              <el-avatar :size="32">{{ userInitial }}</el-avatar>
              <span class="user-name">{{ userName }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">Profile</el-dropdown-item>
                <el-dropdown-item command="settings">Settings</el-dropdown-item>
                <el-dropdown-item divided command="logout">Logout</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
      <el-main class="admin-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import {
  DataAnalysis,
  House,
  Key,
  Document,
  User,
  Setting,
  Monitor,
  Fold,
  Expand,
  ArrowDown
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const isCollapse = ref(false)

const activeMenu = computed(() => route.path)

const userName = computed(() => {
  if (authStore.user) {
    return `${authStore.user.firstName} ${authStore.user.lastName}`
  }
  return 'Admin'
})

const userInitial = computed(() => {
  if (authStore.user) {
    return authStore.user.firstName.charAt(0).toUpperCase()
  }
  return 'A'
})

const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

const handleCommand = (command: string) => {
  if (command === 'logout') {
    authStore.logout()
    router.push('/login')
  } else if (command === 'profile') {
    router.push('/admin/profile')
  } else if (command === 'settings') {
    router.push('/admin/settings')
  }
}
</script>

<style scoped>
.admin-container {
  height: 100vh;
}

.admin-sidebar {
  background-color: #304156;
  transition: width 0.3s;
  overflow-x: hidden;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #2b3a4a;
  color: #fff;
}

.logo h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.admin-header {
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 20px;
  cursor: pointer;
  padding: 10px;
}

.collapse-icon:hover {
  background-color: #f5f5f5;
  border-radius: 4px;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-dropdown:hover {
  background-color: #f5f5f5;
}

.user-name {
  font-size: 14px;
  color: #333;
}

.admin-main {
  background-color: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}

.el-menu {
  border-right: none;
}
</style>
