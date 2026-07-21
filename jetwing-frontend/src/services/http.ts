import axios from 'axios'

/**
 * Resolve API base URL for web vs native (Capacitor) apps.
 * - Web dev: /api (Vite proxy)
 * - Native app: must be absolute URL (device cannot use 127.0.0.1 of PC)
 */
function resolveApiBase(): string {
  const envUrl = import.meta.env.VITE_API_URL as string | undefined
  const nativeUrl = import.meta.env.VITE_NATIVE_API_URL as string | undefined

  // Capacitor native runtime
  try {
    const Cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } })
      .Capacitor
    if (Cap?.isNativePlatform?.()) {
      return (
        nativeUrl ||
        envUrl ||
        // Change this to your public API when published
        'http://192.168.1.68:5000/api'
      )
    }
  } catch {
    /* ignore */
  }

  if (envUrl) return envUrl
  return '/api'
}

export const http = axios.create({
  baseURL: resolveApiBase(),
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  // Re-resolve base on each request in case env changes (dev)
  if (!config.baseURL) config.baseURL = resolveApiBase()
  return config
})

export function apiError(err: unknown, fallback = 'Request failed') {
  const e = err as { response?: { data?: { error?: string } }; message?: string }
  return e?.response?.data?.error || e?.message || fallback
}

export function getApiBase() {
  return resolveApiBase()
}
