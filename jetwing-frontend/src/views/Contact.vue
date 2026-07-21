<template>
  <PublicLayout>
    <div class="page">
      <div class="container">
        <h1>Contact / Enquire</h1>
        <p class="sub">Demo form — messages saved locally until API is connected.</p>

        <div class="grid">
          <form class="form" @submit.prevent="submit">
            <label>
              Name
              <input v-model="form.name" required placeholder="Your name" />
            </label>
            <label>
              Email
              <input v-model="form.email" type="email" required placeholder="you@email.com" />
            </label>
            <label>
              Phone
              <input v-model="form.phone" placeholder="+94 ..." />
            </label>
            <label>
              Interest
              <input v-model="form.tour" placeholder="Tour or hotel name" />
            </label>
            <label>
              Message
              <textarea v-model="form.message" rows="5" required placeholder="Dates, group size, ideas..." />
            </label>
            <button type="submit" class="btn">Send enquiry</button>
            <p v-if="done" class="ok">Thanks! Enquiry saved (demo). Admin can list these later via API.</p>
          </form>

          <aside class="info">
            <h3>{{ site.brandName }}</h3>
            <p>{{ site.tagline }}</p>
            <p><strong>Email:</strong> {{ site.email }}</p>
            <p><strong>Phone:</strong> {{ site.phone }}</p>
            <p><strong>Address:</strong> {{ site.address }}</p>
          </aside>
        </div>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import PublicLayout from '@/components/PublicLayout.vue'
import { useContentStore } from '@/stores/content'

const route = useRoute()
const content = useContentStore()
const site = computed(() => content.site)
const done = ref(false)

const form = reactive({
  name: '',
  email: '',
  phone: '',
  tour: '',
  message: '',
})

watch(
  () => route.query.tour,
  (v) => {
    if (typeof v === 'string') form.tour = v
  },
  { immediate: true }
)

function submit() {
  const key = 'travel_enquiries'
  const list = JSON.parse(localStorage.getItem(key) || '[]')
  list.unshift({
    id: `enq-${Date.now()}`,
    ...form,
    createdAt: new Date().toISOString(),
  })
  localStorage.setItem(key, JSON.stringify(list))
  done.value = true
  form.message = ''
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
h1 {
  font-size: 2rem;
}
.sub {
  color: #666;
  margin: 0.35rem 0 1.5rem;
}
.grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 1.25rem;
}
.form,
.info {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  padding: 1.25rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 0.85rem;
  font-weight: 600;
  font-size: 0.9rem;
}
input,
textarea {
  border: 1px solid #d9d1c4;
  border-radius: 10px;
  padding: 0.7rem 0.8rem;
  font: inherit;
  font-weight: 400;
}
.btn {
  border: none;
  background: #0b3d2e;
  color: #fff;
  border-radius: 999px;
  padding: 0.75rem 1.2rem;
  font-weight: 600;
  cursor: pointer;
}
.ok {
  margin-top: 0.75rem;
  color: #0b3d2e;
  font-weight: 600;
}
.info p {
  color: #555;
  margin: 0.4rem 0;
}
@media (max-width: 800px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
