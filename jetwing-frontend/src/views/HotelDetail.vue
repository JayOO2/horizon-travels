<template>
  <PublicLayout>
    <div v-if="hotel" class="page">
      <div class="hero" :style="{ backgroundImage: `url(${hotel.images[0] || ''})` }">
        <div class="container">
          <span>★ {{ hotel.rating }} · {{ hotel.address.city }}</span>
          <h1>{{ hotel.name }}</h1>
        </div>
      </div>
      <div class="container content">
        <div>
          <p>{{ hotel.description }}</p>
          <h3>Amenities</h3>
          <div class="chips">
            <span v-for="a in hotel.amenities" :key="a" class="chip">{{ a }}</span>
          </div>
          <h3>Rooms</h3>
          <div class="rooms">
            <div v-for="room in rooms" :key="room._id" class="room">
              <div>
                <strong>{{ room.type }} · {{ room.roomNumber }}</strong>
                <p>{{ room.description }}</p>
                <span>LKR {{ room.price.toLocaleString() }} / night · max {{ room.maxOccupancy }} guests</span>
              </div>
              <router-link
                v-if="room.isAvailable"
                class="btn"
                :to="`/booking/${room._id}`"
              >
                Book
              </router-link>
              <span v-else class="sold">Unavailable</span>
            </div>
          </div>
        </div>
        <aside>
          <h3>Location</h3>
          <p>{{ hotel.address.street }}, {{ hotel.address.city }}</p>
          <p>{{ hotel.address.country }}</p>
          <p>{{ hotel.phone }}</p>
          <p>{{ hotel.email }}</p>
          <router-link
            class="btn maps"
            :to="{
              path: '/directions',
              query: { to: `${hotel.name}, ${hotel.address.city}, Sri Lanka` },
            }"
          >
            Get directions (Google Maps)
          </router-link>
        </aside>
      </div>
    </div>
    <div v-else class="container empty">Hotel not found.</div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PublicLayout from '@/components/PublicLayout.vue'
import { useContentStore } from '@/stores/content'

const route = useRoute()
const content = useContentStore()
const hotel = computed(() => content.getHotel(String(route.params.id)))
const rooms = computed(() => content.getRoomsByHotel(String(route.params.id)))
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
  width: min(1120px, 92%);
  margin: 0 auto;
}
.content {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 1.25rem;
  padding: 2rem 0 3rem;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin: 0.5rem 0 1.25rem;
}
.chip {
  background: #efeae2;
  color: #0b3d2e;
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
}
.rooms {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.room {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 12px;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
}
.room p {
  color: #666;
  margin: 0.25rem 0;
  font-size: 0.92rem;
}
.btn {
  background: #0b3d2e;
  color: #fff;
  text-decoration: none;
  padding: 0.6rem 1rem;
  border-radius: 999px;
  font-weight: 600;
  white-space: nowrap;
}
.btn.maps {
  display: inline-flex;
  margin-top: 0.85rem;
  background: #1a73e8;
  font-size: 0.9rem;
  white-space: normal;
  text-align: center;
}
.sold {
  color: #999;
}
aside {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  padding: 1.25rem;
  height: fit-content;
}
aside p {
  color: #555;
  margin: 0.35rem 0;
}
.empty {
  padding: 3rem 0;
}
@media (max-width: 800px) {
  .content {
    grid-template-columns: 1fr;
  }
  .room {
    flex-direction: column;
    align-items: start;
  }
}
</style>
