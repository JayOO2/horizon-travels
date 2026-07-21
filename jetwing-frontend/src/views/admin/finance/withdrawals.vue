<template>
  <div class="wrap">
    <h2>Withdrawal requests</h2>
    <p class="hint">
      Finance department queue — approve to mark paid (bank credit), or reject to return funds.
      Later: wire to real banking / payout API.
    </p>

    <el-table :data="rows" stripe empty-text="No withdrawal requests">
      <el-table-column prop="memberId" label="Member" width="140" />
      <el-table-column prop="id" label="ID" width="140" />
      <el-table-column label="Amount" width="110">
        <template #default="{ row }">LKR {{ row.amount.toLocaleString() }}</template>
      </el-table-column>
      <el-table-column label="Bank" min-width="180">
        <template #default="{ row }">
          {{ row.bankSnapshot.bankName }}
        </template>
      </el-table-column>
      <el-table-column label="Account" min-width="160">
        <template #default="{ row }">
          {{ row.bankSnapshot.accountHolderName }}
          <br />
          <small>{{ row.bankSnapshot.accountNumber }} · {{ row.bankSnapshot.branchName }}</small>
        </template>
      </el-table-column>
      <el-table-column label="NIC" width="140">
        <template #default="{ row }">
          {{ row.bankSnapshot.nic }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="Status" width="110" />
      <el-table-column prop="createdAt" label="Requested" width="170">
        <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="Actions" width="220" fixed="right">
        <template #default="{ row }">
          <template v-if="row.status === 'pending' || row.status === 'processing'">
            <el-button size="small" type="primary" @click="setStatus(row.id, 'processing')">
              Process
            </el-button>
            <el-button size="small" type="success" @click="setStatus(row.id, 'paid')">
              Mark paid
            </el-button>
            <el-button size="small" type="danger" @click="setStatus(row.id, 'rejected')">
              Reject
            </el-button>
          </template>
          <span v-else class="done">—</span>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useWalletStore } from '@/stores/wallet'
import type { WithdrawalStatus } from '@/data/sriLankaBanks'

const wallet = useWalletStore()
const rows = ref<Awaited<ReturnType<typeof wallet.allWithdrawals>>>([])

async function load() {
  try {
    rows.value = await wallet.allWithdrawals()
  } catch {
    ElMessage.error('Failed to load withdrawals — is API running?')
  }
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

async function setStatus(id: string, status: WithdrawalStatus) {
  await wallet.updateWithdrawalStatus(id, status)
  ElMessage.success(`Withdrawal ${status}`)
  await load()
}

onMounted(load)
</script>

<style scoped>
.wrap {
  padding: 8px;
}
.hint {
  color: #666;
  margin: 0.35rem 0 1rem;
  max-width: 720px;
}
.done {
  color: #aaa;
}
small {
  color: #888;
}
</style>
