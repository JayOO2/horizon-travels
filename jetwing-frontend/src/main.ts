import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import { useAuthStore } from './stores/auth'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'
import 'vant/lib/index.css'
import './style.css'
import { initNativeApp } from './native'

void initNativeApp()

const app = createApp(App)

app.config.errorHandler = (err, _instance, info) => {
  console.error('[Vue error]', info, err)
  // Don't wipe the whole app for non-fatal clone/serialization errors
  const msg = String(err ?? '')
  if (msg.includes('DataCloneError') || msg.includes('structuredClone') || msg.includes('could not be cloned')) {
    console.warn('Ignored non-fatal clone error — UI continues')
    return
  }
}

const pinia = createPinia()
app.use(pinia)
app.use(router)
app.use(ElementPlus)

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

try {
  const authStore = useAuthStore()
  authStore.init()
} catch (e) {
  console.error('Auth init failed', e)
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

app.mount('#app')
