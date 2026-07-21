<template>
  <PublicLayout>
    <div class="page">
      <div class="container">
        <h1>Destinations</h1>
        <p class="sub">Places across the island — fake seed data for now.</p>
        <div class="grid">
          <router-link
            v-for="d in destinations"
            :key="d._id"
            :to="`/destinations/${d.slug}`"
            class="card"
            :style="{ backgroundImage: `url(${d.image})` }"
          >
            <div class="overlay">
              <h2>{{ d.name }}</h2>
              <span>{{ d.region }}</span>
              <p>{{ d.summary }}</p>
            </div>
          </router-link>
        </div>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import PublicLayout from '@/components/PublicLayout.vue'
import { useContentStore } from '@/stores/content'

const content = useContentStore()
const destinations = computed(() => content.activeDestinations)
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
  margin: 0.35rem 0 1.5rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1rem;
}
.card {
  min-height: 240px;
  border-radius: 16px;
  background-size: cover;
  background-position: center;
  text-decoration: none;
  overflow: hidden;
  position: relative;
}
.overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 20%, rgba(0, 0, 0, 0.78));
  color: #fff;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: end;
  gap: 0.25rem;
}
.overlay span {
  opacity: 0.9;
  font-size: 0.85rem;
}
.overlay p {
  font-size: 0.9rem;
  opacity: 0.9;
}
</style>
