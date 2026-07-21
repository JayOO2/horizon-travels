<template>
  <PublicLayout>
    <div class="page">
      <div class="container">
        <h1>Bank details (Sri Lanka)</h1>
        <p class="sub">
          Add your bank account so finance can credit approved withdrawals.
          We only need standard account details — we never ask for OTP or banking passwords.
        </p>

        <form class="form" @submit.prevent="save">
          <div class="grid">
            <label>
              Account holder name *
              <input v-model="form.accountHolderName" required placeholder="Name as on bank account" />
            </label>
            <label>
              NIC / Passport *
              <input v-model="form.nic" required placeholder="e.g. 1990XXXXXXXX" />
            </label>
            <label>
              Bank *
              <select v-model="form.bankName" required>
                <option disabled value="">Select bank</option>
                <option v-for="b in banks" :key="b" :value="b">{{ b }}</option>
              </select>
            </label>
            <label>
              Account type *
              <select v-model="form.accountType" required>
                <option value="savings">Savings</option>
                <option value="current">Current</option>
              </select>
            </label>
            <label>
              Branch name *
              <input v-model="form.branchName" required placeholder="e.g. Colombo Fort" />
            </label>
            <label>
              Email
              <input v-model="form.email" type="email" placeholder="you@email.com" />
            </label>
            <label class="full">
              Account number *
              <input
                v-model="form.accountNumber"
                required
                inputmode="numeric"
                placeholder="Bank account number"
                autocomplete="off"
              />
            </label>
          </div>

          <p class="notice">
            We never request bank OTP, PIN, or internet banking passwords.
            Only account details for legitimate fund transfers.
          </p>

          <div class="actions">
            <button type="submit" class="btn primary">Save bank details</button>
            <router-link to="/wallet/withdraw" class="btn ghost">Request withdrawal →</router-link>
          </div>
          <p v-if="saved" class="ok">Bank details saved. You can request a withdrawal now.</p>
        </form>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import PublicLayout from '@/components/PublicLayout.vue'
import { emptyBankDetails, SRI_LANKA_BANKS } from '@/data/sriLankaBanks'
import { useWalletStore } from '@/stores/wallet'

const wallet = useWalletStore()
const banks = SRI_LANKA_BANKS
const saved = ref(false)

// Drop legacy fields (branchCode / mobile / swift) if present in old localStorage
const form = reactive({
  ...emptyBankDetails(),
  accountHolderName: wallet.bankDetails.accountHolderName || '',
  bankName: wallet.bankDetails.bankName || '',
  branchName: wallet.bankDetails.branchName || '',
  accountNumber: wallet.bankDetails.accountNumber || '',
  accountType: wallet.bankDetails.accountType || 'savings',
  nic: wallet.bankDetails.nic || '',
  email: wallet.bankDetails.email || '',
})

async function save() {
  try {
    await wallet.saveBank({
      accountHolderName: form.accountHolderName,
      bankName: form.bankName,
      branchName: form.branchName,
      accountNumber: form.accountNumber,
      accountType: form.accountType,
      nic: form.nic,
      email: form.email,
    })
    saved.value = true
  } catch {
    alert('Save failed — is the API running on port 5000?')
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
  margin-bottom: 0.35rem;
}
.sub {
  color: #5c564d;
  margin-bottom: 1.25rem;
  line-height: 1.55;
}
.form {
  background: #fff;
  border: 1px solid #e7e0d5;
  border-radius: 16px;
  padding: 1.25rem;
}
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.85rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-weight: 600;
  font-size: 0.88rem;
}
label.full {
  grid-column: 1 / -1;
}
input,
select {
  border: 1px solid #d9d1c4;
  border-radius: 10px;
  padding: 0.7rem 0.8rem;
  font: inherit;
  font-weight: 400;
  background: #fff;
}
.notice {
  margin: 1rem 0;
  padding: 0.75rem 1rem;
  background: #f3f8f5;
  border-radius: 10px;
  color: #0b3d2e;
  font-size: 0.9rem;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
.btn {
  border-radius: 999px;
  padding: 0.7rem 1.15rem;
  font-weight: 600;
  text-decoration: none;
  border: none;
  cursor: pointer;
  display: inline-flex;
  font-size: 0.95rem;
}
.btn.primary {
  background: #0b3d2e;
  color: #fff;
}
.btn.ghost {
  background: transparent;
  border: 1px solid #cfc6b8;
  color: #0b3d2e;
}
.ok {
  margin-top: 0.75rem;
  color: #0b3d2e;
  font-weight: 600;
}
@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
