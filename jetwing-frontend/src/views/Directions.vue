<template>
  <PublicLayout>
    <div class="page">
      <div class="container">
        <h1>Get directions</h1>
        <p class="sub">
          We use your current location as the start point, then open
          <strong>Google Maps</strong> with turn-by-turn directions to where you want to go.
        </p>

        <!-- Origin -->
        <section class="card">
          <h2>1. Your location (start)</h2>
          <p v-if="originLabel" class="loc-ok">{{ originLabel }}</p>
          <p v-else class="muted">Tap the button so we can find where you are now.</p>
          <button type="button" class="btn primary" :disabled="locating" @click="locateMe">
            {{ locating ? 'Locating…' : origin ? 'Update my location' : 'Use my current location' }}
          </button>
          <p v-if="locError" class="err">{{ locError }}</p>
          <p class="hint">
            Phone: allow location permission when the browser asks.
          </p>
        </section>

        <!-- Destination -->
        <section class="card">
          <h2>2. Where do you want to go?</h2>
          <label>
            Destination (place name or address)
            <input
              v-model="destination"
              type="text"
              placeholder="e.g. Sigiriya Rock, Galle Fort, hotel name…"
            />
          </label>

          <p class="quick-label">Quick pick</p>
          <div class="chips">
            <button
              v-for="p in quickPlaces"
              :key="p.label"
              type="button"
              class="chip"
              @click="destination = p.query"
            >
              {{ p.label }}
            </button>
          </div>

          <div v-if="hotels.length" class="pick-block">
            <p class="quick-label">Hotels on our site</p>
            <div class="chips">
              <button
                v-for="h in hotels"
                :key="h._id"
                type="button"
                class="chip"
                @click="pickHotel(h)"
              >
                {{ h.name }}
              </button>
            </div>
          </div>
        </section>

        <!-- Travel mode -->
        <section class="card">
          <h2>3. Travel mode</h2>
          <div class="modes">
            <label v-for="m in modes" :key="m.value" class="mode">
              <input v-model="travelMode" type="radio" :value="m.value" />
              <span>{{ m.icon }} {{ m.label }}</span>
            </label>
          </div>
        </section>

        <!-- Actions -->
        <div class="actions">
          <button type="button" class="btn maps" :disabled="!canOpen" @click="openGoogleMaps">
            Open directions in Google Maps
          </button>
          <router-link
            class="btn taxi"
            :to="{
              path: '/taxi',
              query: {
                from: originLabel || '',
                to: destination || '',
              },
            }"
          >
            Book a taxi for this trip
          </router-link>
          <a
            v-if="mapsUrl"
            class="btn ghost"
            :href="mapsUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open link again
          </a>
        </div>
        <p v-if="!canOpen" class="muted center">
          Set your location and a destination to enable directions.
        </p>

        <!-- Preview embed (optional, no API key — uses maps search embed) -->
        <section v-if="embedUrl" class="card map-preview">
          <h2>Map preview</h2>
          <iframe
            class="iframe"
            :src="embedUrl"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            allowfullscreen
          />
          <p class="hint">Full turn-by-turn navigation works best in the Google Maps app.</p>
        </section>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import PublicLayout from '@/components/PublicLayout.vue'
import { useContentStore } from '@/stores/content'
import type { Hotel } from '@/types'

const route = useRoute()
const content = useContentStore()

const origin = ref<{ lat: number; lng: number } | null>(null)
const originLabel = ref('')
const locating = ref(false)
const locError = ref('')
const destination = ref(
  typeof route.query.to === 'string' ? route.query.to : ''
)
const travelMode = ref<'driving' | 'walking' | 'transit' | 'bicycling'>('driving')
const mapsUrl = ref('')

const modes = [
  { value: 'driving' as const, label: 'Driving', icon: '🚗' },
  { value: 'walking' as const, label: 'Walking', icon: '🚶' },
  { value: 'transit' as const, label: 'Transit', icon: '🚌' },
  { value: 'bicycling' as const, label: 'Bike', icon: '🚲' },
]

const quickPlaces = [
  { label: 'Sigiriya', query: 'Sigiriya Rock Fortress, Sri Lanka' },
  { label: 'Galle Fort', query: 'Galle Fort, Sri Lanka' },
  { label: 'Ella', query: 'Ella, Sri Lanka' },
  { label: 'Kandy Temple', query: 'Temple of the Tooth, Kandy, Sri Lanka' },
  { label: 'Yala', query: 'Yala National Park, Sri Lanka' },
  { label: 'Colombo Airport', query: 'Bandaranaike International Airport, Sri Lanka' },
]

const hotels = computed(() => content.activeHotels.slice(0, 8))

const canOpen = computed(
  () => Boolean(origin.value && destination.value.trim().length >= 2)
)

const embedUrl = computed(() => {
  if (!destination.value.trim()) return ''
  const q = encodeURIComponent(destination.value.trim() + ', Sri Lanka')
  return `https://maps.google.com/maps?q=${q}&z=12&output=embed`
})

function pickHotel(h: Hotel) {
  const city = h.address?.city || ''
  destination.value = `${h.name}, ${city}, Sri Lanka`.replace(/,\s*,/g, ',')
}

function locateMe() {
  locError.value = ''
  if (!navigator.geolocation) {
    locError.value = 'Geolocation is not supported on this device/browser.'
    return
  }
  locating.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      origin.value = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      }
      originLabel.value = `Located: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`
      locating.value = false
    },
    (err) => {
      locating.value = false
      if (err.code === err.PERMISSION_DENIED) {
        locError.value =
          'Location permission denied. Enable location for this site in browser settings.'
      } else if (err.code === err.POSITION_UNAVAILABLE) {
        locError.value = 'Location unavailable. Try again outdoors or with GPS on.'
      } else {
        locError.value = 'Could not get location. Please try again.'
      }
    },
    { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }
  )
}

function buildMapsUrl() {
  if (!origin.value || !destination.value.trim()) return ''
  const o = `${origin.value.lat},${origin.value.lng}`
  const d = encodeURIComponent(destination.value.trim())
  const mode = travelMode.value
  // Official Google Maps directions URL (opens app on mobile when installed)
  return `https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${d}&travelmode=${mode}`
}

function openGoogleMaps() {
  const url = buildMapsUrl()
  if (!url) return
  mapsUrl.value = url
  window.open(url, '_blank', 'noopener,noreferrer')
}
</script>

<style scoped>
.page {
  padding: 2.5rem 0 3.5rem;
}
.container {
  width: min(640px, 92%);
  margin: 0 auto;
}
h1 {
  font-size: 1.85rem;
  margin-bottom: 0.35rem;
}
.sub {
  color: #5c564d;
  margin-bottom: 1.25rem;
  line-height: 1.5;
}
.card {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  padding: 1.15rem 1.25rem;
  margin-bottom: 1rem;
}
.card h2 {
  font-size: 1.05rem;
  margin: 0 0 0.65rem;
  color: #0b3d2e;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-weight: 600;
  font-size: 0.9rem;
}
input[type='text'] {
  border: 1px solid #d9d1c4;
  border-radius: 10px;
  padding: 0.7rem 0.85rem;
  font: inherit;
  font-weight: 400;
}
.btn {
  border: none;
  border-radius: 999px;
  padding: 0.7rem 1.15rem;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.95rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
}
.btn.primary {
  background: #0b3d2e;
  color: #fff;
  margin-top: 0.5rem;
}
.btn.maps {
  background: #1a73e8;
  color: #fff;
  width: 100%;
  padding: 0.9rem 1.2rem;
  font-size: 1rem;
}
.btn.maps:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.btn.taxi {
  background: #0b3d2e;
  color: #fff;
  width: 100%;
  margin-top: 0.5rem;
  padding: 0.85rem 1.2rem;
  text-decoration: none;
  justify-content: center;
}
.btn.ghost {
  background: transparent;
  border: 1px solid #cfc6b8;
  color: #0b3d2e;
  margin-top: 0.5rem;
  width: 100%;
}
.loc-ok {
  color: #0b3d2e;
  font-weight: 600;
  font-size: 0.92rem;
}
.muted {
  color: #777;
  font-size: 0.92rem;
}
.center {
  text-align: center;
  margin-top: 0.5rem;
}
.err {
  color: #b00020;
  font-size: 0.9rem;
  margin-top: 0.5rem;
}
.hint {
  font-size: 0.82rem;
  color: #888;
  margin-top: 0.5rem;
}
.quick-label {
  margin: 0.85rem 0 0.4rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #555;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.chip {
  border: 1px solid #d9d1c4;
  background: #f7f5f1;
  border-radius: 999px;
  padding: 0.35rem 0.75rem;
  font-size: 0.85rem;
  cursor: pointer;
  color: #0b3d2e;
  font-weight: 600;
}
.chip:hover {
  background: #efeae2;
}
.modes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}
.mode {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-weight: 500;
  cursor: pointer;
  padding: 0.4rem 0.7rem;
  border: 1px solid #e7e0d5;
  border-radius: 10px;
}
.actions {
  margin: 1rem 0;
}
.map-preview .iframe {
  width: 100%;
  height: 280px;
  border: 0;
  border-radius: 12px;
  margin-top: 0.5rem;
}
</style>
