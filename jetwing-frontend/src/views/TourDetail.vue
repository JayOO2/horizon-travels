<template>
  <PublicLayout>
    <div v-if="tour" class="page">
      <div class="hero" :style="{ backgroundImage: `url(${tour.image})` }">
        <div class="container">
          <span>{{ tour.days }} days · {{ tour.category }}</span>
          <h1>{{ tour.title }}</h1>
          <p>From LKR {{ tour.priceFrom.toLocaleString() }} per person</p>
        </div>
      </div>
      <div class="container content">
        <div class="main">
          <h2>Overview</h2>
          <p>{{ tour.description }}</p>
          <h3>Highlights</h3>
          <ul>
            <li v-for="h in tour.highlights" :key="h">{{ h }}</li>
          </ul>
          <h3>Destinations</h3>
          <div class="chips">
            <router-link
              v-for="slug in tour.destinations"
              :key="slug"
              :to="`/destinations/${slug}`"
              class="chip"
            >
              {{ slug }}
            </router-link>
          </div>
        </div>
        <aside class="side">
          <h3>Interested?</h3>
          <p>Send an enquiry — admin can manage leads later via API.</p>
          <router-link class="btn" :to="{ path: '/contact', query: { tour: tour.title } }">
            Enquire about this tour
          </router-link>
        </aside>
      </div>
    </div>
    <div v-else class="container empty">Tour not found.</div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PublicLayout from '@/components/PublicLayout.vue'
import { useContentStore } from '@/stores/content'

const route = useRoute()
const content = useContentStore()
const tour = computed(() => content.getTour(String(route.params.id)))
</script>

<style scoped>
.hero {
  min-height: 280px;
  background-size: cover;
  background-position: center;
  color: #fff;
  display: flex;
  align-items: end;
  padding: 2rem 0;
  position: relative;
}
.hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
}
.hero .container {
  position: relative;
  z-index: 1;
}
.container {
  width: min(1120px, 92%);
  margin: 0 auto;
}
.content {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 1.5rem;
  padding: 2rem 0 3rem;
}
.main h2,
.main h3 {
  margin: 1rem 0 0.5rem;
}
.main p,
.side p {
  color: #555;
  line-height: 1.6;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.chip {
  background: #efeae2;
  color: #0b3d2e;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  text-decoration: none;
  text-transform: capitalize;
  font-weight: 600;
  font-size: 0.9rem;
}
.side {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  padding: 1.25rem;
  height: fit-content;
}
.btn {
  display: inline-flex;
  margin-top: 1rem;
  background: #0b3d2e;
  color: #fff;
  text-decoration: none;
  padding: 0.75rem 1rem;
  border-radius: 999px;
  font-weight: 600;
}
.empty {
  padding: 3rem 0;
}
@media (max-width: 800px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
