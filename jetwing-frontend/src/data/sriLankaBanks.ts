/** Common Sri Lankan banks for payout forms */
export const SRI_LANKA_BANKS = [
  'Bank of Ceylon (BOC)',
  'People\'s Bank',
  'Commercial Bank of Ceylon',
  'Hatton National Bank (HNB)',
  'Sampath Bank',
  'Nations Trust Bank (NTB)',
  'Seylan Bank',
  'DFCC Bank',
  'National Development Bank (NDB)',
  'Pan Asia Bank',
  'Union Bank of Colombo',
  'Cargills Bank',
  'Amana Bank',
  'HSBC Sri Lanka',
  'Standard Chartered Sri Lanka',
  'Citibank N.A. Sri Lanka',
  'Indian Bank',
  'State Bank of India',
  'ICICI Bank',
  'Axis Bank',
  'Other',
] as const

export type AccountType = 'savings' | 'current'

export interface BankDetails {
  accountHolderName: string
  bankName: string
  branchName: string
  accountNumber: string
  accountType: AccountType
  nic: string
  email: string
  updatedAt: string
}

export type WithdrawalStatus = 'pending' | 'processing' | 'paid' | 'rejected'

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
}

export function emptyBankDetails(): BankDetails {
  return {
    accountHolderName: '',
    bankName: '',
    branchName: '',
    accountNumber: '',
    accountType: 'savings',
    nic: '',
    email: '',
    updatedAt: '',
  }
}
