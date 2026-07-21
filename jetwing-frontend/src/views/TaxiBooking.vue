<template>
  <PublicLayout>
    <div class="page">
      <div class="container">
        <h1>Taxi booking</h1>
        <p class="sub">
          Book a taxi for airport transfers, city rides, or travel between destinations.
          Estimated fares in <strong>LKR</strong>. We confirm by phone.
        </p>

        <form class="card" @submit.prevent="submit">
          <h2>Trip details</h2>

          <label>
            Pickup location *
            <div class="row-inline">
              <input v-model="form.pickup" required placeholder="e.g. Colombo Airport / hotel name" />
              <button type="button" class="btn ghost sm" :disabled="locating" @click="useMyLocation">
                {{ locating ? '…' : 'My location' }}
              </button>
            </div>
          </label>

          <label>
            Drop-off location *
            <input v-model="form.dropoff" required placeholder="e.g. Galle Fort, Sri Lanka" />
          </label>

          <div class="grid2">
            <label>
              Date *
              <input v-model="form.tripDate" type="date" required :min="minDate" />
            </label>
            <label>
              Time *
              <input v-model="form.tripTime" type="time" required />
            </label>
          </div>

          <label>
            Vehicle *
            <select v-model="form.vehicleType" required>
              <option v-for="v in vehicles" :key="v.id" :value="v.id">
                {{ v.label }} — from ~LKR {{ v.sample25km.toLocaleString() }} (25 km sample)
              </option>
            </select>
          </label>

          <label>
            Passengers *
            <input v-model.number="form.passengers" type="number" min="1" max="14" required />
          </label>

          <label>
            Approx. distance (km) — for estimate
            <input v-model.number="form.distanceKm" type="number" min="5" max="500" step="1" />
          </label>

          <p class="fare">
            Estimated fare:
            <strong>LKR {{ estimatedFare.toLocaleString() }}</strong>
            <small>(base + km rate — final price confirmed by operator)</small>
          </p>

          <h2>Passenger</h2>
          <div class="grid2">
            <label>
              Full name *
              <input v-model="form.passengerName" required placeholder="Your name" />
            </label>
            <label>
              Phone *
              <input v-model="form.phone" required placeholder="+94 7X XXX XXXX" />
            </label>
          </div>
          <label>
            Email
            <input v-model="form.email" type="email" placeholder="optional" />
          </label>
          <label>
            Notes
            <textarea v-model="form.notes" rows="2" placeholder="Flight number, child seat, etc." />
          </label>

          <div class="actions">
            <button type="submit" class="btn primary" :disabled="sending">
              {{ sending ? 'Booking…' : 'Book taxi' }}
            </button>
            <router-link
              class="btn maps"
              :to="{
                path: '/directions',
                query: { to: form.dropoff || '' },
              }"
            >
              Preview route on map
            </router-link>
          </div>

          <p v-if="error" class="err">{{ error }}</p>
          <div v-if="success" class="ok-box">
            <strong>Booking received!</strong>
            <p>
              Ref: <code>{{ success.bookingRef }}</code><br />
              Status: {{ success.status }} · Est. LKR {{ success.estimatedFareLkr.toLocaleString() }}
            </p>
            <p class="muted">We will contact {{ form.phone }} to confirm.</p>
          </div>
        </form>

        <section v-if="myBookings.length" class="card">
          <h2>My taxi bookings</h2>
          <div v-for="b in myBookings" :key="b.id" class="booking-row">
            <div>
              <strong>{{ b.bookingRef }}</strong>
              <span class="muted">{{ b.tripDate }} {{ b.tripTime }} · {{ b.vehicleLabel }}</span>
              <p>{{ b.pickup }} → {{ b.dropoff }}</p>
            </div>
            <div class="right">
              <span class="badge" :data-s="b.status">{{ b.status }}</span>
              <span>LKR {{ b.estimatedFareLkr.toLocaleString() }}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import PublicLayout from '@/components/PublicLayout.vue'
import { useAuthStore } from '@/stores/auth'
import { apiError, http } from '@/services/http'

const route = useRoute()
const auth = useAuthStore()

const vehicles = ref<
  Array<{ id: string; label: string; baseLkr: number; perKmLkr: number; sample25km: number }>
>([])
const sending = ref(false)
const locating = ref(false)
const error = ref('')
const success = ref<{
  bookingRef: string
  status: string
  estimatedFareLkr: number
} | null>(null)
const myBookings = ref<Array<Record<string, unknown>>>([])

const form = reactive({
  pickup: typeof route.query.from === 'string' ? route.query.from : '',
  dropoff: typeof route.query.to === 'string' ? route.query.to : '',
  tripDate: '',
  tripTime: '09:00',
  vehicleType: 'car',
  passengers: 2,
  distanceKm: 25,
  passengerName: '',
  phone: '',
  email: '',
  notes: '',
  pickupLat: null as number | null,
  pickupLng: null as number | null,
})

const minDate = computed(() => new Date().toISOString().slice(0, 10))

const estimatedFare = computed(() => {
  const v = vehicles.value.find((x) => x.id === form.vehicleType)
  if (!v) return 0
  const km = Math.max(5, Number(form.distanceKm) || 25)
  return Math.round(v.baseLkr + km * v.perKmLkr)
})

watch(
  () => auth.user,
  (u) => {
    if (u) {
      if (!form.passengerName) form.passengerName = `${u.firstName} ${u.lastName}`.trim()
      if (!form.email) form.email = u.email || ''
      if (!form.phone) form.phone = u.phone || ''
    }
  },
  { immediate: true }
)

async function loadVehicles() {
  try {
    const { data } = await http.get('/taxi/vehicles')
    vehicles.value = data.vehicles || []
  } catch {
    vehicles.value = [
      { id: 'car', label: 'Car (1–3 pax)', baseLkr: 2500, perKmLkr: 150, sample25km: 6250 },
      { id: 'van', label: 'Van (4–7 pax)', baseLkr: 4500, perKmLkr: 220, sample25km: 10000 },
      { id: 'suv', label: 'SUV (1–5 pax)', baseLkr: 5500, perKmLkr: 250, sample25km: 11750 },
      { id: 'luxury', label: 'Luxury car', baseLkr: 8000, perKmLkr: 350, sample25km: 16750 },
    ]
  }
}

async function loadMyBookings() {
  if (!auth.isAuthenticated || auth.isSuperAdmin) return
  try {
    const { data } = await http.get('/taxi/my')
    myBookings.value = data.bookings || []
  } catch {
    myBookings.value = []
  }
}

function useMyLocation() {
  if (!navigator.geolocation) {
    error.value = 'Location not supported on this device'
    return
  }
  locating.value = true
  error.value = ''
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      form.pickupLat = pos.coords.latitude
      form.pickupLng = pos.coords.longitude
      form.pickup = `My location (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)})`
      locating.value = false
    },
    () => {
      locating.value = false
      error.value = 'Could not get location. Allow permission and try again.'
    },
    { enableHighAccuracy: true, timeout: 20000 }
  )
}

async function submit() {
  error.value = ''
  success.value = null
  sending.value = true
  try {
    const { data } = await http.post('/taxi/book', {
      ...form,
      distanceKm: form.distanceKm,
    })
    success.value = data.booking
    form.notes = ''
    await loadMyBookings()
  } catch (e) {
    error.value = apiError(e, 'Booking failed — is API running?')
  } finally {
    sending.value = false
  }
}

onMounted(async () => {
  if (!form.tripDate) form.tripDate = minDate.value
  await loadVehicles()
  await loadMyBookings()
})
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
}
.sub {
  color: #5c564d;
  margin: 0.35rem 0 1.25rem;
  line-height: 1.5;
}
.card {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  padding: 1.25rem;
  margin-bottom: 1.25rem;
}
.card h2 {
  font-size: 1.1rem;
  color: #0b3d2e;
  margin: 0 0 0.85rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-weight: 600;
  font-size: 0.9rem;
  margin-bottom: 0.75rem;
}
input,
select,
textarea {
  border: 1px solid #d9d1c4;
  border-radius: 10px;
  padding: 0.65rem 0.8rem;
  font: inherit;
  font-weight: 400;
}
.grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}
.row-inline {
  display: flex;
  gap: 0.5rem;
}
.row-inline input {
  flex: 1;
}
.fare {
  background: #f3f8f5;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  margin: 0.5rem 0 1rem;
  color: #0b3d2e;
}
.fare small {
  display: block;
  color: #666;
  font-weight: 400;
  margin-top: 0.25rem;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.btn {
  border: none;
  border-radius: 999px;
  padding: 0.7rem 1.15rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
}
.btn.primary {
  background: #0b3d2e;
  color: #fff;
}
.btn.ghost {
  background: #f0ebe3;
  color: #0b3d2e;
  border: 1px solid #d9d1c4;
}
.btn.sm {
  padding: 0.55rem 0.75rem;
  white-space: nowrap;
}
.btn.maps {
  background: #1a73e8;
  color: #fff;
}
.btn:disabled {
  opacity: 0.55;
}
.err {
  color: #b00020;
  margin-top: 0.75rem;
  font-weight: 600;
}
.ok-box {
  margin-top: 1rem;
  padding: 1rem;
  background: #f3f8f5;
  border-radius: 12px;
  color: #0b3d2e;
}
.ok-box code {
  font-size: 1.05em;
}
.muted {
  color: #777;
  font-size: 0.9rem;
}
.booking-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid #eee;
}
.booking-row p {
  margin: 0.25rem 0 0;
  color: #555;
  font-size: 0.92rem;
}
.right {
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-weight: 600;
}
.badge {
  text-transform: capitalize;
  font-size: 0.75rem;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  background: #eee;
}
.badge[data-s='pending'] {
  background: #fff3cd;
  color: #856404;
}
.badge[data-s='confirmed'],
.badge[data-s='assigned'] {
  background: #cce5ff;
  color: #004085;
}
.badge[data-s='completed'] {
  background: #d4edda;
  color: #155724;
}
.badge[data-s='cancelled'] {
  background: #f8d7da;
  color: #721c24;
}
@media (max-width: 560px) {
  .grid2 {
    grid-template-columns: 1fr;
  }
}
</style>
