<template>
  <PublicLayout>
    <div v-if="dest" class="page">
      <div class="hero" :style="{ backgroundImage: `url(${dest.image})` }">
        <div class="container">
          <span>{{ dest.region }}</span>
          <h1>{{ dest.name }}</h1>
        </div>
      </div>
      <div class="container body">
        <p class="lead">{{ dest.summary }}</p>
        <p>{{ dest.description }}</p>
        <h3>Experiences</h3>
        <div class="chips">
          <span v-for="e in dest.experiences" :key="e" class="chip">{{ e }}</span>
        </div>
        <div class="actions">
          <router-link to="/tours" class="btn">Browse related tours</router-link>
          <router-link
            class="btn maps"
            :to="{ path: '/directions', query: { to: `${dest.name}, Sri Lanka` } }"
          >
            Get directions (Google Maps)
          </router-link>
        </div>
      </div>
    </div>
    <div v-else class="container empty">Destination not found.</div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PublicLayout from '@/components/PublicLayout.vue'
import { useContentStore } from '@/stores/content'

const route = useRoute()
const content = useContentStore()
const dest = computed(() => content.getDestination(String(route.params.id)))
</script>

<style scoped>
.hero {
  min-height: 260px;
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
  width: min(800px, 92%);
  margin: 0 auto;
}
.body {
  padding: 2rem 0 3rem;
}
.lead {
  font-size: 1.15rem;
  color: #333;
  margin-bottom: 0.75rem;
}
p {
  color: #555;
  line-height: 1.65;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.75rem 0 1.25rem;
}
.chip {
  background: #efeae2;
  color: #0b3d2e;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.9rem;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: 0.5rem;
}
.btn {
  display: inline-flex;
  background: #0b3d2e;
  color: #fff;
  text-decoration: none;
  padding: 0.7rem 1.1rem;
  border-radius: 999px;
  font-weight: 600;
}
.btn.maps {
  background: #1a73e8;
}
.empty {
  padding: 3rem 0;
}
</style>
