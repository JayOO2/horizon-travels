<template>
  <div class="wrap">
    <h2>Members & verification</h2>
    <p class="hint">
      Members register with <strong>agent invite code</strong>. They stay
      <strong>pending</strong> until you verify — then they can login and earn.
      Data is stored in <strong>MongoDB</strong>.
    </p>

    <el-card class="block" shadow="never">
      <template #header>
        <div class="card-head">
          <span>Agent invite codes</span>
          <el-button type="primary" size="small" @click="showCodeDialog = true">Add agent code</el-button>
        </div>
      </template>
      <el-table :data="codes" size="small" stripe v-loading="loading">
        <el-table-column prop="code" label="Agent invite code" min-width="160" />
        <el-table-column prop="label" label="Agent / label" min-width="140" />
        <el-table-column prop="usedCount" label="Used" width="80" />
        <el-table-column label="Active" width="100">
          <template #default="{ row }">
            <el-switch :model-value="row.active" @change="(v: string | number | boolean) => toggleCode(row.code, Boolean(v))" />
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="block" shadow="never">
      <template #header>Pending verification</template>
      <el-table :data="pending" stripe empty-text="No pending members" v-loading="loading">
        <el-table-column prop="memberId" label="Member ID" width="130" />
        <el-table-column label="Name" min-width="120">
          <template #default="{ row }">{{ row.firstName }} {{ row.lastName }}</template>
        </el-table-column>
        <el-table-column prop="email" label="Email" min-width="180" />
        <el-table-column prop="phone" label="Phone" width="130" />
        <el-table-column prop="inviteCode" label="Agent code" width="150" />
        <el-table-column label="Registered" width="170">
          <template #default="{ row }">{{ fmt(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="Actions" width="240" fixed="right">
          <template #default="{ row }">
            <el-button type="success" size="small" @click="approve(row.id)">Verify & allow login</el-button>
            <el-button type="danger" size="small" plain @click="reject(row.id)">Reject</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="block" shadow="never">
      <template #header>All members</template>
      <el-table :data="all" stripe v-loading="loading">
        <el-table-column prop="memberId" label="Member ID" width="130" />
        <el-table-column prop="email" label="Email" min-width="180" />
        <el-table-column label="Name" min-width="120">
          <template #default="{ row }">{{ row.firstName }} {{ row.lastName }}</template>
        </el-table-column>
        <el-table-column prop="inviteCode" label="Agent code" width="140" />
        <el-table-column label="Status" width="120">
          <template #default="{ row }">
            <el-tag :type="row.verifyStatus === 'verified' ? 'success' : row.verifyStatus === 'rejected' ? 'danger' : 'warning'">
              {{ row.verifyStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Actions" width="200">
          <template #default="{ row }">
            <el-button v-if="row.verifyStatus !== 'verified'" link type="success" @click="approve(row.id)">Verify</el-button>
            <el-button v-if="row.verifyStatus === 'verified'" link type="warning" @click="revoke(row.id)">Revoke login</el-button>
            <el-button v-if="row.verifyStatus !== 'rejected'" link type="danger" @click="reject(row.id)">Reject</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="showCodeDialog" title="New agent invite code" width="420px">
      <el-form label-position="top">
        <el-form-item label="Agent invite code">
          <el-input v-model="newCode" placeholder="e.g. AGENT-COLOMBO-01" />
        </el-form-item>
        <el-form-item label="Agent name / label">
          <el-input v-model="newLabel" placeholder="Agent name" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCodeDialog = false">Cancel</el-button>
        <el-button type="primary" @click="addCode">Create agent code</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore, type StoredMember } from '@/stores/auth'
import { apiError, http } from '@/services/http'

const auth = useAuthStore()
const loading = ref(false)
const all = ref<StoredMember[]>([])
const codes = ref<Array<{ code: string; label: string; active: boolean; usedCount: number }>>([])
const showCodeDialog = ref(false)
const newCode = ref('')
const newLabel = ref('')

const pending = computed(() => all.value.filter((m) => m.verifyStatus === 'pending'))

function fmt(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

async function load() {
  loading.value = true
  try {
    all.value = await auth.listMembers()
    const { data } = await http.get('/members/invite-codes/list')
    codes.value = data.codes || []
  } catch (e) {
    ElMessage.error(apiError(e, 'Failed to load members — is API running?'))
  } finally {
    loading.value = false
  }
}

async function approve(id: string) {
  await auth.verifyMember(id)
  ElMessage.success('Member verified — they can login now')
  await load()
}

async function reject(id: string) {
  try {
    const { value } = await ElMessageBox.prompt('Reason (optional)', 'Reject member', {
      confirmButtonText: 'Reject',
      cancelButtonText: 'Cancel',
    })
    await auth.rejectMember(id, value)
    ElMessage.warning('Member rejected')
    await load()
  } catch {
    /* cancel */
  }
}

async function revoke(id: string) {
  await auth.revokeMemberAccess(id)
  ElMessage.info('Login access revoked')
  await load()
}

async function toggleCode(code: string, active: boolean) {
  await http.patch(`/members/invite-codes/${encodeURIComponent(code)}`, { active })
  await load()
}

async function addCode() {
  try {
    await http.post('/members/invite-codes', {
      code: newCode.value,
      label: newLabel.value,
    })
    showCodeDialog.value = false
    newCode.value = ''
    newLabel.value = ''
    ElMessage.success('Agent invite code created')
    await load()
  } catch (e) {
    ElMessage.error(apiError(e))
  }
}

onMounted(load)
</script>

<style scoped>
.wrap { padding: 8px; }
.hint { color: #666; margin: 0.35rem 0 1rem; max-width: 720px; line-height: 1.5; }
.block { margin-bottom: 1rem; }
.card-head { display: flex; justify-content: space-between; align-items: center; }
</style>
