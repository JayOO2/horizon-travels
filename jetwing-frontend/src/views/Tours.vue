<template>
  <PublicLayout>
    <div class="page">
      <div class="container">
        <h1>Tours & packages</h1>
        <p class="sub">Island itineraries — demo data, editable from Admin later.</p>
        <div class="grid">
          <router-link
            v-for="tour in tours"
            :key="tour._id"
            :to="`/tours/${tour.slug}`"
            class="card"
          >
            <div class="img" :style="{ backgroundImage: `url(${tour.image})` }" />
            <div class="body">
              <span>{{ tour.days }} days · {{ tour.category }}</span>
              <h2>{{ tour.title }}</h2>
              <p>{{ tour.summary }}</p>
              <strong>From LKR {{ tour.priceFrom.toLocaleString() }}</strong>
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
const tours = computed(() => content.activeTours)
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
  margin-bottom: 0.35rem;
}
.sub {
  color: #666;
  margin-bottom: 1.5rem;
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
}
.body {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.body span {
  color: #0b3d2e;
  font-size: 0.85rem;
  font-weight: 600;
}
.body p {
  color: #666;
  font-size: 0.92rem;
}
</style>
