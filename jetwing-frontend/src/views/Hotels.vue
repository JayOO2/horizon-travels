<template>
  <PublicLayout>
    <div class="page">
      <div class="container">
        <h1>Hotels</h1>
        <p class="sub">Stays along your journey — mock data mode.</p>

        <div class="search">
          <input v-model="q" placeholder="Search by name or city" />
        </div>

        <div class="grid">
          <router-link
            v-for="hotel in filtered"
            :key="hotel._id"
            :to="`/hotels/${hotel._id}`"
            class="card"
          >
            <div
              class="img"
              :style="{ backgroundImage: `url(${hotel.images[0] || ''})` }"
            />
            <div class="body">
              <span>★ {{ hotel.rating }} · {{ hotel.address.city }}</span>
              <h2>{{ hotel.name }}</h2>
              <p>{{ hotel.description }}</p>
            </div>
          </router-link>
        </div>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import PublicLayout from '@/components/PublicLayout.vue'
import { useContentStore } from '@/stores/content'

const content = useContentStore()
const q = ref('')

const filtered = computed(() => {
  const term = q.value.trim().toLowerCase()
  const list = content.activeHotels
  if (!term) return list
  return list.filter(
    (h) =>
      h.name.toLowerCase().includes(term) ||
      h.address.city.toLowerCase().includes(term) ||
      h.description.toLowerCase().includes(term)
  )
})
</script>

<style scoped>
.page {
  padding: 2.5rem 0 3.5rem;
}
.container {
  width: min(1120px, 92%);
  margin: 0 auto;
}
h1 {
  font-size: 2rem;
}
.sub {
  color: #666;
  margin: 0.35rem 0 1rem;
}
.search input {
  width: 100%;
  max-width: 420px;
  border: 1px solid #d9d1c4;
  border-radius: 12px;
  padding: 0.75rem 1rem;
  margin-bottom: 1.25rem;
  font: inherit;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1rem;
}
.card {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
}
.img {
  height: 170px;
  background-size: cover;
  background-position: center;
  background-color: #ddd;
}
.body {
  padding: 1rem;
}
.body span {
  color: #0b3d2e;
  font-weight: 600;
  font-size: 0.85rem;
}
.body h2 {
  font-size: 1.1rem;
  margin: 0.35rem 0;
}
.body p {
  color: #666;
  font-size: 0.92rem;
}
</style>
