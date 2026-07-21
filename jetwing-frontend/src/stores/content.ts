import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  mockDestinations,
  mockHotels,
  mockOffers,
  mockRooms,
  mockTours,
  type Destination,
  type Offer,
  type Tour,
} from '@/data/mock'
// Offer used in normalizeOffers
import type { Hotel, Room } from '@/types'
import { getSiteConfig, saveSiteConfig, type SiteConfig } from '@/config/site'

const TOURS_KEY = 'travel_mock_tours'
const DEST_KEY = 'travel_mock_destinations'
const HOTELS_KEY = 'travel_mock_hotels'
const ROOMS_KEY = 'travel_mock_rooms'
const OFFERS_KEY = 'travel_mock_offers'

function cloneData<T>(value: T): T {
  try {
    return JSON.parse(JSON.stringify(value)) as T
  } catch {
    return value
  }
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw) as T
      if (parsed != null) return parsed
    }
  } catch {
    try {
      localStorage.removeItem(key)
    } catch {
      /* ignore */
    }
  }
  return cloneData(fallback)
}

function asImageList(images: unknown, fallback?: string): string[] {
  if (Array.isArray(images)) {
    return images.filter((x): x is string => typeof x === 'string' && x.length > 0).slice(0, 8)
  }
  if (typeof images === 'string' && images.length > 0) return [images]
  if (fallback) return [fallback]
  return []
}

function normalizeOffers(list: unknown): Offer[] {
  if (!Array.isArray(list)) return cloneData(mockOffers)
  return list.map((raw) => {
    const o = (raw || {}) as Partial<Offer>
    const images = asImageList(o.images, o.image)
    return {
      _id: String(o._id || `offer-${Math.random().toString(36).slice(2)}`),
      title: String(o.title || 'Untitled'),
      discountLabel: String(o.discountLabel || 'Offer'),
      priceFrom: Number(o.priceFrom) || 0,
      priceUnit: o.priceUnit === 'per_room' ? 'per_room' : 'per_day',
      summary: String(o.summary || ''),
      description: String(o.description || o.body || o.summary || ''),
      body: String(o.body || o.description || ''),
      location: String(o.location || `${o.title || 'Destination'}, Sri Lanka`),
      image: String(o.image || images[0] || ''),
      images,
      isActive: o.isActive !== false,
    }
  })
}

function saveJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    // Quota exceeded (e.g. huge base64 photos) — skip cache, keep memory state
    console.warn('localStorage save skipped for', key, e)
  }
}

export const useContentStore = defineStore('content', () => {
  const site = ref<SiteConfig>(getSiteConfig())
  const tours = ref<Tour[]>(loadJson(TOURS_KEY, mockTours))
  const destinations = ref<Destination[]>(loadJson(DEST_KEY, mockDestinations))
  const hotels = ref<Hotel[]>(loadJson(HOTELS_KEY, mockHotels as Hotel[]))
  const rooms = ref<Room[]>(loadJson(ROOMS_KEY, mockRooms as unknown as Room[]))
  const offers = ref<Offer[]>(normalizeOffers(loadJson(OFFERS_KEY, mockOffers)))

  const activeTours = computed(() => tours.value.filter((t) => t.isActive))
  const activeDestinations = computed(() => destinations.value.filter((d) => d.isActive))
  const activeHotels = computed(() => hotels.value.filter((h) => h.isActive))
  const activeOffers = computed(() => offers.value.filter((o) => o.isActive))

  function refreshSite() {
    site.value = getSiteConfig()
  }

  function updateSite(partial: Partial<SiteConfig>) {
    site.value = saveSiteConfig(partial)
  }

  function persistAll() {
    saveJson(TOURS_KEY, tours.value)
    saveJson(DEST_KEY, destinations.value)
    saveJson(HOTELS_KEY, hotels.value)
    saveJson(ROOMS_KEY, rooms.value)
    saveJson(OFFERS_KEY, offers.value)
  }

  function getTour(idOrSlug: string) {
    return tours.value.find((t) => t._id === idOrSlug || t.slug === idOrSlug)
  }

  function getDestination(idOrSlug: string) {
    return destinations.value.find((d) => d._id === idOrSlug || d.slug === idOrSlug)
  }

  function getHotel(id: string) {
    return hotels.value.find((h) => h._id === id)
  }

  function getRoomsByHotel(hotelId: string) {
    return rooms.value.filter((r) => {
      const hid = typeof r.hotel === 'string' ? r.hotel : (r.hotel as Hotel)?._id
      return hid === hotelId
    })
  }

  function getRoom(id: string) {
    return rooms.value.find((r) => r._id === id)
  }

  // --- Admin CRUD (local for now; swap to API later) ---
  function upsertTour(tour: Tour) {
    const i = tours.value.findIndex((t) => t._id === tour._id)
    if (i >= 0) tours.value[i] = tour
    else tours.value.push(tour)
    persistAll()
  }

  function deleteTour(id: string) {
    tours.value = tours.value.filter((t) => t._id !== id)
    persistAll()
  }

  function upsertDestination(dest: Destination) {
    const i = destinations.value.findIndex((d) => d._id === dest._id)
    if (i >= 0) destinations.value[i] = dest
    else destinations.value.push(dest)
    persistAll()
  }

  function deleteDestination(id: string) {
    destinations.value = destinations.value.filter((d) => d._id !== id)
    persistAll()
  }

  function upsertHotel(hotel: Hotel) {
    const i = hotels.value.findIndex((h) => h._id === hotel._id)
    if (i >= 0) hotels.value[i] = hotel
    else hotels.value.push(hotel)
    persistAll()
  }

  function deleteHotel(id: string) {
    hotels.value = hotels.value.filter((h) => h._id !== id)
    persistAll()
  }

  function upsertRoom(room: Room) {
    const i = rooms.value.findIndex((r) => r._id === room._id)
    if (i >= 0) rooms.value[i] = room
    else rooms.value.push(room)
    persistAll()
  }

  function deleteRoom(id: string) {
    rooms.value = rooms.value.filter((r) => r._id !== id)
    persistAll()
  }

  function upsertOffer(offer: Offer) {
    const i = offers.value.findIndex((o) => o._id === offer._id)
    if (i >= 0) offers.value[i] = offer
    else offers.value.push(offer)
    persistAll()
  }

  function deleteOffer(id: string) {
    offers.value = offers.value.filter((o) => o._id !== id)
    persistAll()
  }

  async function fetchOffersFromApi(admin = false) {
    const { http } = await import('@/services/http')
    const path = admin ? '/ads/all' : '/ads'
    const { data } = await http.get(path)
    // Plain JSON only — never assign raw axios/reactive proxies
    const plain = JSON.parse(JSON.stringify(data.offers || data.ads || []))
    const list = normalizeOffers(plain)
    offers.value = list
    // Don't persist huge payloads to localStorage
    try {
      saveJson(OFFERS_KEY, list.map((o) => ({
        ...o,
        // strip data-URL photos from cache to avoid quota / clone issues
        images: o.images.filter((u) => !u.startsWith('data:')).slice(0, 8),
        image: o.image?.startsWith('data:') ? '' : o.image,
      })))
    } catch {
      /* ignore */
    }
    return list
  }

  async function createOfferApi(payload: Partial<Offer>) {
    const { http } = await import('@/services/http')
    const { data } = await http.post('/ads', payload)
    await fetchOffersFromApi(true)
    return data.offer
  }

  async function saveOfferApi(id: string, payload: Partial<Offer>) {
    const { http } = await import('@/services/http')
    const { data } = await http.put(`/ads/${id}`, payload)
    await fetchOffersFromApi(true)
    return data.offer
  }

  async function deleteOfferApi(id: string) {
    const { http } = await import('@/services/http')
    await http.delete(`/ads/${id}`)
    await fetchOffersFromApi(true)
  }

  function resetToSeed() {
    tours.value = cloneData(mockTours)
    destinations.value = cloneData(mockDestinations)
    hotels.value = cloneData(mockHotels as Hotel[])
    rooms.value = cloneData(mockRooms as unknown as Room[])
    offers.value = cloneData(mockOffers)
    persistAll()
  }

  return {
    site,
    tours,
    destinations,
    hotels,
    rooms,
    offers,
    activeTours,
    activeDestinations,
    activeHotels,
    activeOffers,
    refreshSite,
    updateSite,
    getTour,
    getDestination,
    getHotel,
    getRoomsByHotel,
    getRoom,
    upsertTour,
    deleteTour,
    upsertDestination,
    deleteDestination,
    upsertHotel,
    deleteHotel,
    upsertRoom,
    deleteRoom,
    upsertOffer,
    deleteOffer,
    fetchOffersFromApi,
    createOfferApi,
    saveOfferApi,
    deleteOfferApi,
    resetToSeed,
    persistAll,
  }
})
