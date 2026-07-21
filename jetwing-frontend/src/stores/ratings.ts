import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface AdRating {
  adId: string
  userId: string
  userName: string
  stars: number
  comment: string
  createdAt: string
}

const KEY = 'travel_ad_ratings'

function load(): AdRating[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as AdRating[]
  } catch {
    /* ignore */
  }
  return []
}

export const useRatingsStore = defineStore('ratings', () => {
  const ratings = ref<AdRating[]>(load())

  function persist() {
    localStorage.setItem(KEY, JSON.stringify(ratings.value))
  }

  function forAd(adId: string) {
    return ratings.value.filter((r) => r.adId === adId)
  }

  function averageForAd(adId: string) {
    const list = forAd(adId)
    if (!list.length) return 0
    return list.reduce((s, r) => s + r.stars, 0) / list.length
  }

  function userRating(adId: string, userId: string) {
    return ratings.value.find((r) => r.adId === adId && r.userId === userId) || null
  }

  function rate(input: {
    adId: string
    userId: string
    userName: string
    stars: number
    comment?: string
  }) {
    if (input.stars < 1 || input.stars > 5) throw new Error('Stars must be 1–5')
    const existing = ratings.value.findIndex(
      (r) => r.adId === input.adId && r.userId === input.userId
    )
    const row: AdRating = {
      adId: input.adId,
      userId: input.userId,
      userName: input.userName,
      stars: input.stars,
      comment: input.comment || '',
      createdAt: new Date().toISOString(),
    }
    if (existing >= 0) ratings.value[existing] = row
    else ratings.value.unshift(row)
    persist()
    return row
  }

  return {
    ratings,
    forAd,
    averageForAd,
    userRating,
    rate,
  }
})
