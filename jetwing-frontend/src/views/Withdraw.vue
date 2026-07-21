<template>
  <PublicLayout>
    <div class="page">
      <div class="container">
        <h1>Request withdrawal</h1>
        <p class="sub">
          Funds are paid to your saved Sri Lanka bank account after finance department approval.
        </p>

        <div class="cards">
          <div class="stat">
            <span>Available balance</span>
            <strong>{{ formatLkr(wallet.balance) }}</strong>
          </div>
          <div class="stat">
            <span>Pending / processing</span>
            <strong>{{ formatLkr(wallet.pendingTotal) }}</strong>
          </div>
        </div>

        <div v-if="!wallet.hasCompleteBankDetails" class="warn">
          Bank details incomplete.
          <router-link to="/wallet/bank-details">Add Sri Lanka bank details first →</router-link>
        </div>

        <div v-else class="bank-preview">
          <h3>Payout account</h3>
          <p>
            <strong>{{ b.accountHolderName }}</strong> · {{ b.bankName }} ·
            ****{{ last4 }} · {{ b.branchName }}
          </p>
          <router-link to="/wallet/bank-details">Edit bank details</router-link>
        </div>

        <form class="form" @submit.prevent="submit">
          <label>
            Amount (LKR) *
            <input v-model.number="amount" type="number" min="100" step="100" required />
          </label>
          <label>
            Note for finance (optional)
            <textarea v-model="note" rows="3" placeholder="e.g. Commission payout week 28" />
          </label>
          <button class="btn" type="submit" :disabled="!wallet.hasCompleteBankDetails">
            Submit withdrawal request
          </button>
          <p v-if="msg" :class="error ? 'err' : 'ok'">{{ msg }}</p>
        </form>

        <section class="history">
          <h2>Your withdrawal history</h2>
          <div v-if="!wallet.withdrawals.length" class="empty">No requests yet.</div>
          <div v-for="w in wallet.withdrawals" :key="w.id" class="row">
            <div>
              <strong>{{ formatLkr(w.amount) }}</strong>
              <span class="muted">{{ formatDate(w.createdAt) }}</span>
              <p class="muted">{{ w.bankSnapshot.bankName }} · ****{{ tail(w.bankSnapshot.accountNumber) }}</p>
            </div>
            <span class="badge" :data-s="w.status">{{ w.status }}</span>
          </div>
        </section>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import PublicLayout from '@/components/PublicLayout.vue'
import { useWalletStore } from '@/stores/wallet'
import { formatLkr } from '@/utils/money'

const wallet = useWalletStore()
const amount = ref(5000)
const note = ref('')
const msg = ref('')
const error = ref(false)

const b = computed(() => wallet.bankDetails)
const last4 = computed(() => tail(b.value.accountNumber))

function tail(acc: string) {
  const s = (acc || '').replace(/\s/g, '')
  return s.slice(-4) || '----'
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

async function submit() {
  msg.value = ''
  error.value = false
  try {
    await wallet.requestWithdrawal(Number(amount.value), note.value)
    msg.value = 'Request submitted. Finance will credit your bank after approval.'
    note.value = ''
  } catch (e: unknown) {
    error.value = true
    const ax = e as { response?: { data?: { error?: string } }; message?: string }
    msg.value = ax?.response?.data?.error || ax?.message || 'Request failed'
  }
}
</script>

<style scoped>
.page {
  padding: 2.5rem 0 3.5rem;
}
.container {
  width: min(720px, 92%);
  margin: 0 auto;
}
h1 {
  font-size: 1.85rem;
}
.sub {
  color: #5c564d;
  margin: 0.35rem 0 1.25rem;
}
.cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.stat {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 14px;
  padding: 1rem;
}
.stat span {
  display: block;
  color: #666;
  font-size: 0.85rem;
}
.stat strong {
  font-size: 1.4rem;
  color: #0b3d2e;
}
.warn {
  background: #fff6e8;
  border: 1px solid #f0d9a8;
  border-radius: 12px;
  padding: 0.9rem 1rem;
  margin-bottom: 1rem;
}
.warn a {
  color: #0b3d2e;
  font-weight: 600;
}
.bank-preview {
  background: #f3f8f5;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
}
.bank-preview a {
  color: #0b3d2e;
  font-weight: 600;
}
.form {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 2rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-weight: 600;
  font-size: 0.88rem;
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
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ok {
  color: #0b3d2e;
  font-weight: 600;
}
.err {
  color: #b00020;
  font-weight: 600;
}
.history h2 {
  font-size: 1.2rem;
  margin-bottom: 0.75rem;
}
.row {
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
.badge {
  text-transform: capitalize;
  font-weight: 700;
  font-size: 0.8rem;
  height: fit-content;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: #eee;
}
.badge[data-s='pending'] {
  background: #fff3cd;
  color: #856404;
}
.badge[data-s='processing'] {
  background: #cce5ff;
  color: #004085;
}
.badge[data-s='paid'] {
  background: #d4edda;
  color: #155724;
}
.badge[data-s='rejected'] {
  background: #f8d7da;
  color: #721c24;
}
.empty {
  color: #888;
}
@media (max-width: 640px) {
  .cards {
    grid-template-columns: 1fr;
  }
}
</style>
