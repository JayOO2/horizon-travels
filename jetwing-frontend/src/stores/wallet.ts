import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { emptyBankDetails, type BankDetails, type WithdrawalStatus } from '@/data/sriLankaBanks'
import { useAuthStore } from '@/stores/auth'
import { apiError, http } from '@/services/http'

export const COMMISSION_RATE = 0.01

export interface MemberOrder {
  id: string
  adId: string
  adTitle: string
  orderValue: number
  commission: number
  commissionRate: number
  status: string
  createdAt: string
}

export interface WithdrawalRequest {
  id: string
  amount: number
  currency: string
  note: string
  status: WithdrawalStatus
  bankSnapshot: BankDetails
  createdAt: string
  processedAt?: string
  adminNote?: string
  memberId?: string
  memberEmail?: string
  memberName?: string
}

export const useWalletStore = defineStore('wallet', () => {
  const bankDetails = ref<BankDetails>(emptyBankDetails())
  const withdrawals = ref<WithdrawalRequest[]>([])
  const balance = ref(0)
  const orders = ref<MemberOrder[]>([])
  const loading = ref(false)

  const hasCompleteBankDetails = computed(() => {
    const b = bankDetails.value
    return Boolean(
      b.accountHolderName && b.bankName && b.branchName && b.accountNumber && b.nic
    )
  })

  const pendingTotal = computed(() =>
    withdrawals.value
      .filter((w) => w.status === 'pending' || w.status === 'processing')
      .reduce((s, w) => s + w.amount, 0)
  )

  async function refresh() {
    const auth = useAuthStore()
    if (!auth.isAuthenticated || auth.isSuperAdmin) {
      if (!auth.isSuperAdmin) {
        balance.value = 0
        orders.value = []
        withdrawals.value = []
        bankDetails.value = emptyBankDetails()
      }
      return
    }
    loading.value = true
    try {
      const { data } = await http.get('/wallet/me')
      // plain data only
      const plain = JSON.parse(JSON.stringify(data)) as {
        balance?: number
        orders?: MemberOrder[]
        withdrawals?: Array<Record<string, unknown>>
        bankDetails?: Partial<BankDetails> & { updatedAt?: string }
      }
      balance.value = plain.balance || 0
      orders.value = plain.orders || []
      withdrawals.value = (plain.withdrawals || []).map((w) => ({
        ...(w as unknown as WithdrawalRequest),
        id: String((w as { id?: string; _id?: string }).id || (w as { _id?: string })._id || ''),
      }))
      if (plain.bankDetails) {
        bankDetails.value = {
          ...emptyBankDetails(),
          accountHolderName: plain.bankDetails.accountHolderName || '',
          bankName: plain.bankDetails.bankName || '',
          branchName: plain.bankDetails.branchName || '',
          accountNumber: plain.bankDetails.accountNumber || '',
          accountType: plain.bankDetails.accountType === 'current' ? 'current' : 'savings',
          nic: plain.bankDetails.nic || '',
          email: plain.bankDetails.email || '',
          updatedAt: plain.bankDetails.updatedAt || '',
        }
      }
    } catch (e) {
      console.warn('wallet refresh', apiError(e))
    } finally {
      loading.value = false
    }
  }

  async function saveBank(details: Partial<BankDetails>) {
    const { data } = await http.put('/wallet/bank-details', details)
    bankDetails.value = {
      ...emptyBankDetails(),
      ...data.bankDetails,
      updatedAt: data.bankDetails?.updatedAt || new Date().toISOString(),
    }
  }

  async function placeAdOrder(input: {
    adId: string
    adTitle: string
    orderValue: number
  }) {
    const { data } = await http.post('/wallet/orders', { adId: input.adId })
    balance.value = data.balance
    if (data.order) orders.value.unshift(data.order)
    return { order: data.order, commission: data.commission as number }
  }

  async function requestWithdrawal(amount: number, note: string) {
    const { data } = await http.post('/wallet/withdraw', { amount, note })
    balance.value = data.balance
    await refresh()
    return data.withdrawal
  }

  async function allWithdrawals(): Promise<WithdrawalRequest[]> {
    const { data } = await http.get('/wallet/admin/withdrawals')
    return data.withdrawals || []
  }

  async function updateWithdrawalStatus(id: string, status: WithdrawalStatus, adminNote?: string) {
    await http.patch(`/wallet/admin/withdrawals/${id}`, { status, adminNote })
  }

  const auth = useAuthStore()
  watch(
    () => auth.user?.id,
    () => {
      refresh()
    },
    { immediate: true }
  )

  return {
    bankDetails,
    withdrawals,
    balance,
    orders,
    loading,
    hasCompleteBankDetails,
    pendingTotal,
    refresh,
    saveBank,
    placeAdOrder,
    requestWithdrawal,
    allWithdrawals,
    updateWithdrawalStatus,
    COMMISSION_RATE,
  }
})
