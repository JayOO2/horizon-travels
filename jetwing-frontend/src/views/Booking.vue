<template>
  <PublicLayout>
    <div class="page">
      <div class="container" v-if="room && hotel">
        <h1>Book room</h1>
        <div class="summary">
          <h2>{{ hotel.name }} — {{ room.roomNumber }}</h2>
          <p>{{ room.description }}</p>
          <strong>LKR {{ room.price.toLocaleString() }} / night · max {{ room.maxOccupancy }} guests</strong>
        </div>

        <form class="form" @submit.prevent="submit">
          <label>
            Check-in
            <input v-model="form.checkIn" type="date" required />
          </label>
          <label>
            Check-out
            <input v-model="form.checkOut" type="date" required />
          </label>
          <label>
            Guests
            <input v-model.number="form.guests" type="number" min="1" :max="room.maxOccupancy" required />
          </label>
          <label>
            Your name
            <input v-model="form.name" required />
          </label>
          <label>
            Email
            <input v-model="form.email" type="email" required />
          </label>
          <label>
            Special requests
            <textarea v-model="form.notes" rows="3" />
          </label>

          <div class="totals">
            <div>Nights: <strong>{{ nights }}</strong></div>
            <div>Total: <strong>LKR {{ total.toLocaleString() }}</strong></div>
          </div>

          <button class="btn" type="submit" :disabled="nights < 1">Confirm booking (demo)</button>
          <p v-if="done" class="ok">Booking saved locally. Admin API can manage these later.</p>
        </form>
      </div>
      <div v-else class="container">Room not found.</div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PublicLayout from '@/components/PublicLayout.vue'
import { useContentStore } from '@/stores/content'
import type { Hotel } from '@/types'

const route = useRoute()
const router = useRouter()
const content = useContentStore()
const done = ref(false)

const room = computed(() => content.getRoom(String(route.params.roomId)))
const hotel = computed(() => {
  const r = room.value
  if (!r) return null
  const hid = typeof r.hotel === 'string' ? r.hotel : (r.hotel as Hotel)._id
  return content.getHotel(hid) || null
})

const form = reactive({
  checkIn: '',
  checkOut: '',
  guests: 2,
  name: '',
  email: '',
  notes: '',
})

const nights = computed(() => {
  if (!form.checkIn || !form.checkOut) return 0
  const a = new Date(form.checkIn).getTime()
  const b = new Date(form.checkOut).getTime()
  const n = Math.round((b - a) / (1000 * 60 * 60 * 24))
  return n > 0 ? n : 0
})

const total = computed(() => (room.value ? nights.value * room.value.price : 0))

function submit() {
  if (!room.value || !hotel.value || nights.value < 1) return
  const key = 'travel_bookings'
  const list = JSON.parse(localStorage.getItem(key) || '[]')
  const booking = {
    id: `bk-${Date.now()}`,
    roomId: room.value._id,
    hotelId: hotel.value._id,
    hotelName: hotel.value.name,
    ...form,
    nights: nights.value,
    total: total.value,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
  list.unshift(booking)
  localStorage.setItem(key, JSON.stringify(list))
  done.value = true
  setTimeout(() => router.push('/hotels'), 1500)
}
</script>

<style scoped>
.page {
  padding: 2rem 0 3rem;
}
.container {
  width: min(640px, 92%);
  margin: 0 auto;
}
.summary {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  padding: 1rem;
  margin: 1rem 0;
}
.summary p {
  color: #666;
  margin: 0.35rem 0;
}
.form {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-weight: 600;
  font-size: 0.9rem;
}
input,
textarea {
  border: 1px solid #d9d1c4;
  border-radius: 10px;
  padding: 0.65rem 0.8rem;
  font: inherit;
  font-weight: 400;
}
.totals {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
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
  opacity: 0.5;
}
.ok {
  color: #0b3d2e;
  font-weight: 600;
}
</style>
