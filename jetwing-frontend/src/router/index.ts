import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'Home', component: () => import('@/views/Home.vue') },
  { path: '/tours', name: 'Tours', component: () => import('@/views/Tours.vue') },
  { path: '/tours/:id', name: 'TourDetail', component: () => import('@/views/TourDetail.vue') },
  { path: '/destinations', name: 'Destinations', component: () => import('@/views/Destinations.vue') },
  {
    path: '/destinations/:id',
    name: 'DestinationDetail',
    component: () => import('@/views/DestinationDetail.vue'),
  },
  { path: '/hotels', name: 'Hotels', component: () => import('@/views/Hotels.vue') },
  { path: '/hotels/:id', name: 'HotelDetail', component: () => import('@/views/HotelDetail.vue') },
  { path: '/contact', name: 'Contact', component: () => import('@/views/Contact.vue') },
  {
    path: '/directions',
    name: 'Directions',
    component: () => import('@/views/Directions.vue'),
  },
  {
    path: '/taxi',
    name: 'TaxiBooking',
    component: () => import('@/views/TaxiBooking.vue'),
  },
  {
    path: '/advertisements',
    name: 'Advertisements',
    component: () => import('@/views/Advertisements.vue'),
    meta: { requiresAuth: true, memberOnly: true },
  },
  {
    path: '/booking/:roomId',
    name: 'Booking',
    component: () => import('@/views/Booking.vue'),
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { guest: true },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { guest: true },
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/wallet/bank-details',
    name: 'BankDetails',
    component: () => import('@/views/BankDetails.vue'),
    meta: { requiresAuth: true, memberOnly: true },
  },
  {
    path: '/wallet/withdraw',
    name: 'Withdraw',
    component: () => import('@/views/Withdraw.vue'),
    meta: { requiresAuth: true, memberOnly: true },
  },
  {
    path: '/bookings/:id',
    name: 'BookingDetail',
    component: () => import('@/views/BookingDetail.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('@/views/AdminLogin.vue'),
  },
  // Admin setup disabled — only one hardcoded superadmin
  {
    path: '/admin/setup',
    redirect: '/admin/login',
  },
  {
    path: '/admin',
    component: () => import('@/components/admin/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true, superAdminOnly: true },
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
      },
      {
        path: 'content/tours',
        name: 'AdminContentTours',
        component: () => import('@/views/admin/content/tours.vue'),
      },
      {
        path: 'content/ads',
        name: 'AdminContentAds',
        component: () => import('@/views/admin/content/ads.vue'),
      },
      {
        path: 'content/settings',
        name: 'AdminContentSettings',
        component: () => import('@/views/admin/content/settings.vue'),
      },
      {
        path: 'finance/withdrawals',
        name: 'AdminWithdrawals',
        component: () => import('@/views/admin/finance/withdrawals.vue'),
      },
      {
        path: 'members',
        name: 'AdminMembers',
        component: () => import('@/views/admin/members/list.vue'),
      },
      {
        path: 'hotel/list',
        name: 'AdminHotelList',
        component: () => import('@/views/admin/hotel/list.vue'),
      },
      {
        path: 'room/list',
        name: 'AdminRoomList',
        component: () => import('@/views/admin/room/list.vue'),
      },
      {
        path: 'booking/list',
        name: 'AdminBookingList',
        component: () => import('@/views/admin/booking/list.vue'),
      },
      {
        path: 'taxi',
        name: 'AdminTaxi',
        component: () => import('@/views/admin/taxi/list.vue'),
      },
      {
        path: 'user/list',
        name: 'AdminUserList',
        component: () => import('@/views/admin/user/list.vue'),
      },
      {
        path: 'system/config',
        name: 'AdminSystemConfig',
        component: () => import('@/views/admin/system/config.vue'),
      },
      {
        path: 'system/dict',
        name: 'AdminSystemDict',
        component: () => import('@/views/admin/system/dict.vue'),
      },
      {
        path: 'monitor/online',
        name: 'AdminMonitorOnline',
        component: () => import('@/views/admin/monitor/online.vue'),
      },
      {
        path: 'monitor/server',
        name: 'AdminMonitorServer',
        component: () => import('@/views/admin/monitor/server.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore()
  const isAdminRoute = to.path.startsWith('/admin') && to.name !== 'AdminLogin'

  // Block members from any admin page
  if (isAdminRoute) {
    if (!authStore.isAuthenticated) {
      next({ name: 'AdminLogin', query: { redirect: to.fullPath } })
      return
    }
    if (!authStore.isSuperAdmin) {
      ElMessage.error('Only Super Admin can access the admin panel')
      next({ name: 'Home' })
      return
    }
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    if (to.path.startsWith('/admin')) {
      next({ name: 'AdminLogin', query: { redirect: to.fullPath } })
    } else {
      next({ name: 'Login', query: { redirect: to.fullPath } })
    }
  } else if (to.meta.guest && authStore.isAuthenticated) {
    // Superadmin on guest pages → stay; members go home
    if (authStore.isSuperAdmin) next()
    else next({ name: 'Home' })
  } else if (to.meta.requiresAdmin || to.meta.superAdminOnly) {
    if (authStore.isSuperAdmin) next()
    else {
      ElMessage.error('Super Admin only')
      next({ name: 'AdminLogin' })
    }
  } else {
    next()
  }
})

export default router
