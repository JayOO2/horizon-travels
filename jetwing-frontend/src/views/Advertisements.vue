<template>
  <PublicLayout>
    <div class="page">
      <div class="container">
        <div class="head">
          <div>
            <h1>Advertisements & orders</h1>
            <p class="sub">
              Members only. Place an order → earn <strong>1%</strong> of the ad
              value (LKR) as commission in your wallet. Rate each ad 1–5 stars.
            </p>
          </div>
          <div class="wallet-chip">
            <span v-if="auth.user?.memberId">ID {{ auth.user.memberId }}</span>
            <span>Wallet</span>
            <strong>{{ formatLkr(wallet.balance) }}</strong>
            <router-link to="/wallet/withdraw">Withdraw</router-link>
          </div>
        </div>

        <div class="list">
          <article v-for="ad in ads" :key="ad._id" class="ad">
            <div class="gallery">
              <div
                class="img main"
                :style="{ backgroundImage: `url(${cover(ad)})` }"
              />
              <div v-if="photos(ad).length > 1" class="thumbs">
                <button
                  v-for="(p, i) in photos(ad).slice(0, 8)"
                  :key="i"
                  type="button"
                  class="thumb"
                  :style="{ backgroundImage: `url(${p})` }"
                  @click="selected[ad._id] = p"
                />
              </div>
            </div>
            <div class="body">
              <span class="tag">{{ ad.discountLabel }}</span>
              <h2>{{ ad.title }}</h2>
              <p>{{ ad.summary }}</p>
              <p class="desc">{{ ad.description || ad.body || '' }}</p>
              <p class="price">
                Price:
                <strong>{{ formatLkr(ad.priceFrom) }}</strong>
                <span class="unit">/ {{ unitLabel(ad.priceUnit) }}</span>
                · Commission (1%):
                <strong class="comm">{{ formatLkr(commissionOf(ad.priceFrom)) }}</strong>
              </p>

              <p v-if="ad.location" class="loc">
                📍 {{ ad.location }}
              </p>

              <div class="order-box">
                <button type="button" class="btn primary" @click="orderAd(ad)">
                  Place order & earn 1%
                </button>
                <router-link
                  class="btn maps"
                  :to="{ path: '/directions', query: { to: directionQuery(ad) } }"
                >
                  Get directions
                </router-link>
                <p v-if="orderMsg[ad._id]" class="ok">{{ orderMsg[ad._id] }}</p>
              </div>

              <div class="rating-block">
                <div class="avg">
                  <span class="stars-display">{{ starBar(avg(ad._id)) }}</span>
                  <span class="avg-num">
                    {{ avg(ad._id) ? avg(ad._id).toFixed(1) : 'No ratings' }}
                    <small>({{ count(ad._id) }})</small>
                  </span>
                </div>
                <p class="rate-label">Your rating</p>
                <div class="star-pick">
                  <button
                    v-for="n in 5"
                    :key="n"
                    type="button"
                    class="star-btn"
                    :class="{ on: (draft[ad._id] || myStars(ad._id)) >= n }"
                    @click="draft[ad._id] = n"
                  >
                    ★
                  </button>
                </div>
                <input
                  v-model="comments[ad._id]"
                  class="comment"
                  placeholder="Optional comment"
                />
                <button type="button" class="btn" @click="submitRating(ad._id)">
                  Submit rating
                </button>
                <p v-if="rateMsg[ad._id]" class="ok">{{ rateMsg[ad._id] }}</p>
              </div>
            </div>
          </article>
        </div>

        <section v-if="wallet.orders.length" class="orders">
          <h2>My ad orders</h2>
          <div v-for="o in wallet.orders" :key="o.id" class="order-row">
            <div>
              <strong>{{ o.adTitle }}</strong>
              <span class="muted">
                Value {{ formatLkr(o.orderValue) }} · {{ formatDate(o.createdAt) }}
              </span>
            </div>
            <span class="comm-badge">+{{ formatLkr(o.commission) }} (1%)</span>
          </div>
        </section>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import PublicLayout from '@/components/PublicLayout.vue'
import { useContentStore } from '@/stores/content'
import { useAuthStore } from '@/stores/auth'
import { useRatingsStore } from '@/stores/ratings'
import { COMMISSION_RATE, useWalletStore } from '@/stores/wallet'
import type { AdPriceUnit, Offer } from '@/data/mock'
import { formatLkr } from '@/utils/money'
import { http } from '@/services/http'

const content = useContentStore()
const auth = useAuthStore()
const ratings = useRatingsStore()
const wallet = useWalletStore()

const ads = computed(() => content.activeOffers)

onMounted(async () => {
  try {
    await content.fetchOffersFromApi(false)
    await wallet.refresh()
  } catch {
    /* fallback local */
  }
})
const draft = reactive<Record<string, number>>({})
const comments = reactive<Record<string, string>>({})
const rateMsg = reactive<Record<string, string>>({})
const orderMsg = reactive<Record<string, string>>({})
const selected = reactive<Record<string, string>>({})

function photos(ad: Offer) {
  if (ad.images?.length) return ad.images.slice(0, 8)
  return ad.image ? [ad.image] : []
}
function cover(ad: Offer) {
  return selected[ad._id] || photos(ad)[0] || ''
}
function unitLabel(u: AdPriceUnit | undefined) {
  return u === 'per_room' ? 'per room' : 'per day'
}

function directionQuery(ad: Offer) {
  const loc = (ad.location || '').trim()
  if (loc) return loc
  return `${ad.title}, Sri Lanka`
}
function commissionOf(value: number) {
  return Math.round(value * COMMISSION_RATE * 100) / 100
}
function avg(adId: string) {
  return ratings.averageForAd(adId)
}
function count(adId: string) {
  return ratings.forAd(adId).length
}
function myStars(adId: string) {
  const u = auth.user
  if (!u) return 0
  return ratings.userRating(adId, u.id)?.stars || 0
}
function starBar(n: number) {
  const full = Math.round(n)
  return '★'.repeat(full) + '☆'.repeat(5 - full)
}
function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

async function orderAd(ad: Offer) {
  try {
    const { commission } = await wallet.placeAdOrder({
      adId: ad._id,
      adTitle: ad.title,
      orderValue: ad.priceFrom,
    })
    orderMsg[ad._id] =
      `Order placed! ${formatLkr(commission)} (1%) credited to your wallet.`
    await wallet.refresh()
  } catch (e: unknown) {
    orderMsg[ad._id] = e instanceof Error ? e.message : 'Order failed'
  }
}

async function submitRating(adId: string) {
  const u = auth.user
  if (!u) return
  const stars = draft[adId] || myStars(adId)
  if (!stars) {
    rateMsg[adId] = 'Please select 1–5 stars'
    return
  }
  try {
    await http.post(`/ads/${adId}/ratings`, {
      stars,
      comment: comments[adId] || '',
    })
    ratings.rate({
      adId,
      userId: u.id,
      userName: `${u.firstName} ${u.lastName}`,
      stars,
      comment: comments[adId] || '',
    })
    rateMsg[adId] = 'Rating saved. Thank you!'
  } catch {
    rateMsg[adId] = 'Rating failed — is API running?'
  }
}
</script>

<style scoped>
.page {
  padding: 2.5rem 0 3.5rem;
}
.container {
  width: min(960px, 92%);
  margin: 0 auto;
}
.head {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}
h1 {
  font-size: 1.85rem;
}
.sub {
  color: #666;
  margin: 0.35rem 0 0;
  max-width: 560px;
}
.wallet-chip {
  background: #0b3d2e;
  color: #fff;
  border-radius: 14px;
  padding: 0.85rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 160px;
}
.wallet-chip a {
  color: #f5e6c8;
  font-size: 0.85rem;
  font-weight: 600;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.ad {
  display: grid;
  grid-template-columns: 280px 1fr;
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  overflow: hidden;
}
.gallery {
  display: flex;
  flex-direction: column;
  background: #f0ebe3;
}
.img.main {
  min-height: 200px;
  flex: 1;
  background-size: cover;
  background-position: center;
}
.thumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 6px;
}
.thumb {
  width: 48px;
  height: 36px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-size: cover;
  background-position: center;
  cursor: pointer;
  padding: 0;
}
.body {
  padding: 1.1rem 1.25rem;
}
.tag {
  color: #0b3d2e;
  font-weight: 700;
  font-size: 0.85rem;
}
.body h2 {
  font-size: 1.25rem;
  margin: 0.35rem 0;
}
.body p {
  color: #555;
  margin: 0.25rem 0;
}
.desc {
  white-space: pre-wrap;
  line-height: 1.5;
}
.unit {
  color: #666;
  font-weight: 500;
}
.comm {
  color: #0b3d2e !important;
}
.loc {
  color: #0b3d2e !important;
  font-weight: 600;
  font-size: 0.92rem;
  margin: 0.5rem 0 !important;
}
.order-box {
  margin: 0.85rem 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}
.btn {
  border: none;
  background: #0b3d2e;
  color: #fff;
  border-radius: 999px;
  padding: 0.55rem 1rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
}
.btn.maps {
  background: #1a73e8;
}
.ok {
  color: #0b3d2e !important;
  font-weight: 600;
  margin-top: 0.4rem !important;
  width: 100%;
}
.rating-block {
  margin-top: 0.5rem;
  padding-top: 0.85rem;
  border-top: 1px solid #eee;
}
.avg {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.5rem;
}
.stars-display {
  color: #e6a23c;
  letter-spacing: 2px;
}
.rate-label {
  font-weight: 600;
  color: #333 !important;
}
.star-pick {
  display: flex;
  gap: 0.25rem;
  margin: 0.25rem 0 0.5rem;
}
.star-btn {
  border: none;
  background: transparent;
  font-size: 1.6rem;
  color: #ccc;
  cursor: pointer;
  line-height: 1;
  padding: 0;
}
.star-btn.on {
  color: #e6a23c;
}
.comment {
  width: 100%;
  border: 1px solid #d9d1c4;
  border-radius: 10px;
  padding: 0.55rem 0.75rem;
  margin-bottom: 0.5rem;
  font: inherit;
}
.orders {
  margin-top: 2rem;
}
.order-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 12px;
  padding: 0.85rem 1rem;
  margin-bottom: 0.5rem;
}
.muted {
  display: block;
  color: #777;
  font-size: 0.85rem;
  font-weight: 400;
}
.comm-badge {
  color: #0b3d2e;
  font-weight: 700;
  white-space: nowrap;
}
@media (max-width: 700px) {
  .ad {
    grid-template-columns: 1fr;
  }
}
</style>
