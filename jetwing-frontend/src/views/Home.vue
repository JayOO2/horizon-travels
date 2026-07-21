<template>
  <PublicLayout>
    <section class="hero">
      <div class="container hero-inner">
        <p class="eyebrow">Sri Lanka travel platform</p>
        <h1>Where dreams take flight</h1>
        <p class="lead">{{ site.tagline }}</p>
        <div class="hero-actions">
          <router-link to="/tours" class="btn btn-light">View tours</router-link>
          <router-link to="/hotels" class="btn btn-outline">Browse hotels</router-link>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>What’s your journey?</h2>
            <p>Pick a style — culture, wildlife, romance, or adventure.</p>
          </div>
          <router-link to="/tours">All tours →</router-link>
        </div>
        <div class="card-grid">
          <router-link
            v-for="tour in tours.slice(0, 4)"
            :key="tour._id"
            :to="`/tours/${tour.slug}`"
            class="card"
          >
            <div class="card-img" :style="{ backgroundImage: `url(${tour.image})` }" />
            <div class="card-body">
              <span class="tag">{{ tour.days }} days · {{ tour.category }}</span>
              <h3>{{ tour.title }}</h3>
              <p>{{ tour.summary }}</p>
              <strong>From LKR {{ tour.priceFrom.toLocaleString() }}</strong>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <section class="section alt">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Magical destinations</h2>
            <p>Forts, forests, temples, beaches — choose your path.</p>
          </div>
          <router-link to="/destinations">All destinations →</router-link>
        </div>
        <div class="dest-grid">
          <router-link
            v-for="d in destinations.slice(0, 6)"
            :key="d._id"
            :to="`/destinations/${d.slug}`"
            class="dest-card"
            :style="{ backgroundImage: `url(${d.image})` }"
          >
            <div class="dest-overlay">
              <h3>{{ d.name }}</h3>
              <span>{{ d.region }}</span>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Luxurious stays</h2>
            <p>Handpicked hotels and lodges along the way.</p>
          </div>
          <router-link to="/hotels">All hotels →</router-link>
        </div>
        <div class="card-grid">
          <router-link
            v-for="hotel in hotels.slice(0, 4)"
            :key="hotel._id"
            :to="`/hotels/${hotel._id}`"
            class="card"
          >
            <div
              class="card-img"
              :style="{ backgroundImage: `url(${hotel.images[0]})` }"
            />
            <div class="card-body">
              <span class="tag">★ {{ hotel.rating }} · {{ hotel.address.city }}</span>
              <h3>{{ hotel.name }}</h3>
              <p>{{ hotel.description }}</p>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <section class="section alt" v-if="offers.length">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Member offers</h2>
            <p>
              Login as a member to order ads (earn 1% commission) and leave 5-star ratings.
            </p>
          </div>
        </div>
        <div class="card-grid two">
          <div v-for="o in offers" :key="o._id" class="card">
            <div class="card-img" :style="{ backgroundImage: `url(${o.image})` }" />
            <div class="card-body">
              <span class="tag">{{ o.discountLabel }}</span>
              <h3>{{ o.title }}</h3>
              <p>{{ o.summary }}</p>
              <router-link v-if="auth.isAuthenticated" to="/advertisements" class="text-link">
                Open member ads →
              </router-link>
              <router-link v-else to="/login?redirect=/advertisements" class="text-link">
                Login to order & rate →
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="cta">
      <div class="container cta-inner">
        <h2>Ready to plan your trip?</h2>
        <p>Tell us your dates and interests — we’ll craft an itinerary.</p>
        <router-link to="/contact" class="btn btn-light">Contact us</router-link>
      </div>
    </section>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import PublicLayout from '@/components/PublicLayout.vue'
import { useContentStore } from '@/stores/content'
import { useAuthStore } from '@/stores/auth'

const content = useContentStore()
const auth = useAuthStore()
const site = computed(() => content.site)
const tours = computed(() => content.activeTours)
const destinations = computed(() => content.activeDestinations)
const hotels = computed(() => content.activeHotels)
const offers = computed(() => content.activeOffers)
</script>

<style scoped>
.container {
  width: min(1120px, 92%);
  margin: 0 auto;
}
.hero {
  background:
    linear-gradient(120deg, rgba(11, 61, 46, 0.88), rgba(11, 61, 46, 0.45)),
    url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80') center/cover;
  color: #fff;
  padding: 5.5rem 0 4.5rem;
}
.hero-inner {
  max-width: 680px;
}
.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.78rem;
  opacity: 0.9;
  margin-bottom: 0.75rem;
}
.hero h1 {
  font-size: clamp(2.2rem, 5vw, 3.4rem);
  line-height: 1.1;
  margin-bottom: 0.75rem;
}
.lead {
  font-size: 1.1rem;
  opacity: 0.92;
  margin-bottom: 1.5rem;
}
.hero-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.btn {
  border-radius: 999px;
  padding: 0.75rem 1.25rem;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
}
.btn-light {
  background: #f5e6c8;
  color: #0b3d2e;
}
.btn-outline {
  border: 1px solid rgba(255, 255, 255, 0.7);
  color: #fff;
}
.section {
  padding: 3.5rem 0;
}
.section.alt {
  background: #efeae2;
}
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.section-head h2 {
  font-size: 1.75rem;
  margin-bottom: 0.35rem;
}
.section-head p {
  color: #5c564d;
}
.section-head a,
.text-link {
  color: #0b3d2e;
  font-weight: 600;
  text-decoration: none;
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}
.card-grid.two {
  grid-template-columns: repeat(2, 1fr);
}
.card {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  border: 1px solid #e7e0d5;
  display: flex;
  flex-direction: column;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
}
.card-img {
  height: 160px;
  background-size: cover;
  background-position: center;
}
.card-body {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  flex: 1;
}
.card-body h3 {
  font-size: 1.05rem;
}
.card-body p {
  color: #666;
  font-size: 0.9rem;
  flex: 1;
}
.tag {
  font-size: 0.78rem;
  color: #0b3d2e;
  font-weight: 600;
}
.dest-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}
.dest-card {
  min-height: 200px;
  border-radius: 16px;
  background-size: cover;
  background-position: center;
  text-decoration: none;
  overflow: hidden;
  position: relative;
}
.dest-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  display: flex;
  flex-direction: column;
  justify-content: end;
  padding: 1rem;
  color: #fff;
}
.cta {
  background: #0b3d2e;
  color: #fff;
  padding: 3rem 0;
}
.cta-inner {
  text-align: center;
}
.cta h2 {
  margin-bottom: 0.5rem;
}
.cta p {
  opacity: 0.9;
  margin-bottom: 1.25rem;
}
@media (max-width: 1000px) {
  .card-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .dest-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 640px) {
  .card-grid,
  .card-grid.two,
  .dest-grid {
    grid-template-columns: 1fr;
  }
  .section-head {
    flex-direction: column;
    align-items: start;
  }
}
</style>
