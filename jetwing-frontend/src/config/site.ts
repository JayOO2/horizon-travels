/**
 * Site branding & settings.
 * Phase 1: local config / localStorage (fake data mode)
 * Phase 2: load/save via Admin API
 */
export interface SiteConfig {
  brandName: string
  tagline: string
  phone: string
  email: string
  address: string
  currency: string
  useMockData: boolean
}

const STORAGE_KEY = 'travel_site_config'

const defaults: SiteConfig = {
  // Change anytime in Admin → Settings (or localStorage). Use YOUR legal brand for production.
  brandName: 'Horizon Travels LK',
  tagline: 'Discover Sri Lanka — tours, hotels & experiences',
  phone: '+94 77 000 0000',
  email: 'hello@horizontravels.lk',
  address: 'Colombo, Sri Lanka',
  currency: 'LKR',
  useMockData: true,
}

export function getSiteConfig(): SiteConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...defaults, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return { ...defaults }
}

export function saveSiteConfig(partial: Partial<SiteConfig>): SiteConfig {
  const next = { ...getSiteConfig(), ...partial }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  return next
}

export function resetSiteConfig(): SiteConfig {
  localStorage.removeItem(STORAGE_KEY)
  return { ...defaults }
}
