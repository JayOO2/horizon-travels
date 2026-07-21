<template>
  <div class="public-layout">
    <header class="site-header">
      <div class="container header-inner">
        <router-link to="/" class="brand">
          <span class="brand-mark">✈</span>
          <span>
            <strong>{{ site.brandName }}</strong>
            <small>{{ site.tagline }}</small>
          </span>
        </router-link>

        <nav class="nav desktop-nav">
          <router-link to="/">Home</router-link>
          <router-link to="/tours">Tours</router-link>
          <router-link to="/destinations">Destinations</router-link>
          <router-link to="/hotels">Hotels</router-link>
          <router-link to="/directions">Directions</router-link>
          <router-link to="/taxi">Taxi</router-link>
          <router-link to="/contact">Contact</router-link>
          <!-- Member-only after login -->
          <template v-if="authStore.isAuthenticated">
            <router-link to="/advertisements">Ads & orders</router-link>
            <router-link to="/wallet/bank-details">Bank details</router-link>
            <router-link to="/wallet/withdraw">Withdraw</router-link>
          </template>
        </nav>

        <div class="header-actions">
          <a class="phone" :href="`tel:${site.phone}`">{{ site.phone }}</a>
          <template v-if="!authStore.isAuthenticated">
            <router-link to="/login" class="btn btn-ghost">Login</router-link>
            <router-link to="/register" class="btn btn-primary">Register</router-link>
          </template>
          <template v-else>
            <span class="hello" :title="authStore.user?.memberId || ''">
              Hi, {{ authStore.user?.firstName }}
              <template v-if="authStore.user?.memberId"> · {{ authStore.user.memberId }}</template>
              · LKR {{ wallet.balance.toLocaleString() }}
            </span>
            <router-link to="/advertisements" class="btn btn-primary">My ads</router-link>
            <button type="button" class="btn btn-ghost" @click="authStore.logout()">Logout</button>
          </template>
          <button class="menu-btn" type="button" @click="menuOpen = !menuOpen" aria-label="Menu">☰</button>
        </div>
      </div>

      <nav v-if="menuOpen" class="mobile-nav">
        <router-link to="/" @click="menuOpen = false">Home</router-link>
        <router-link to="/tours" @click="menuOpen = false">Tours</router-link>
        <router-link to="/destinations" @click="menuOpen = false">Destinations</router-link>
        <router-link to="/hotels" @click="menuOpen = false">Hotels</router-link>
        <router-link to="/directions" @click="menuOpen = false">Directions</router-link>
        <router-link to="/taxi" @click="menuOpen = false">Taxi booking</router-link>
        <router-link to="/contact" @click="menuOpen = false">Contact</router-link>
        <template v-if="authStore.isAuthenticated">
          <router-link to="/advertisements" @click="menuOpen = false">Ads, orders & ratings</router-link>
          <router-link to="/wallet/bank-details" @click="menuOpen = false">Bank details</router-link>
          <router-link to="/wallet/withdraw" @click="menuOpen = false">Withdraw</router-link>
          <button type="button" class="mobile-logout" @click="authStore.logout(); menuOpen = false">Logout</button>
        </template>
        <template v-else>
          <router-link to="/login" @click="menuOpen = false">Login</router-link>
          <router-link to="/register" @click="menuOpen = false">Register</router-link>
        </template>

      </nav>
    </header>

    <main>
      <slot />
    </main>

    <footer class="site-footer">
      <div class="container footer-grid">
        <div>
          <h3>{{ site.brandName }}</h3>
          <p>{{ site.tagline }}</p>
        </div>
        <div>
          <h4>Explore</h4>
          <router-link to="/tours">Tours</router-link>
          <router-link to="/hotels">Hotels</router-link>
          <router-link to="/destinations">Destinations</router-link>
        </div>
        <div>
          <h4>Contact</h4>
          <p>{{ site.email }}</p>
          <p>{{ site.phone }}</p>
          <p>{{ site.address }}</p>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© {{ year }} {{ site.brandName }}. Members earn · daily withdraw available.</span>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useContentStore } from '@/stores/content'
import { useAuthStore } from '@/stores/auth'
import { useWalletStore } from '@/stores/wallet'

const content = useContentStore()
const authStore = useAuthStore()
const wallet = useWalletStore()
const menuOpen = ref(false)
const site = computed(() => content.site)
const year = new Date().getFullYear()
</script>

<style scoped>
.public-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f7f5f1;
  color: #1c1c1c;
}
.container {
  width: min(1120px, 92%);
  margin: 0 auto;
}
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(255, 255, 255, 0.95);
  border-bottom: 1px solid #e8e2d8;
  backdrop-filter: blur(8px);
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 72px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  text-decoration: none;
  color: inherit;
}
.brand-mark {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: #0b3d2e;
  color: #f5e6c8;
}
.brand strong {
  display: block;
  font-size: 1rem;
  line-height: 1.1;
}
.brand small {
  display: block;
  color: #6b655c;
  font-size: 0.72rem;
  max-width: 220px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nav {
  display: flex;
  gap: 1.1rem;
}
.nav a {
  text-decoration: none;
  color: #333;
  font-weight: 500;
  font-size: 0.95rem;
}
.nav a.router-link-active {
  color: #0b3d2e;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.phone {
  color: #0b3d2e;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
}
.btn {
  border: none;
  border-radius: 999px;
  padding: 0.55rem 1rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  font-size: 0.9rem;
}
.btn-primary {
  background: #0b3d2e;
  color: #fff;
}
.btn-ghost {
  background: transparent;
  color: #0b3d2e;
  border: 1px solid #cfc6b8;
}
.hello {
  font-size: 0.88rem;
  color: #0b3d2e;
  font-weight: 600;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mobile-logout {
  border: none;
  background: transparent;
  text-align: left;
  font: inherit;
  font-weight: 500;
  color: #222;
  padding: 0;
  cursor: pointer;
}
.menu-btn {
  display: none;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 8px;
  padding: 0.4rem 0.6rem;
  font-size: 1.1rem;
}
.mobile-nav {
  display: none;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem 4% 1rem;
  border-top: 1px solid #eee;
  background: #fff;
}
.mobile-nav a {
  text-decoration: none;
  color: #222;
  font-weight: 500;
}
main {
  flex: 1;
}
.site-footer {
  margin-top: auto;
  background: #0b3d2e;
  color: #f3eee6;
  padding: 2.5rem 0 1.25rem;
}
.footer-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 1.5rem;
}
.footer-grid a {
  display: block;
  color: #d9d0c2;
  text-decoration: none;
  margin-top: 0.35rem;
}
.footer-grid h3,
.footer-grid h4 {
  margin-bottom: 0.5rem;
}
.footer-bottom {
  margin-top: 1.75rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.85rem;
  color: #cfc6b8;
}
.footer-bottom a {
  color: #f5e6c8;
}
@media (max-width: 900px) {
  .desktop-nav,
  .phone {
    display: none;
  }
  .menu-btn {
    display: inline-flex;
  }
  .mobile-nav {
    display: flex;
  }
  .footer-grid {
    grid-template-columns: 1fr;
  }
  .footer-bottom {
    flex-direction: column;
  }
  .brand small {
    display: none;
  }
}
</style>
