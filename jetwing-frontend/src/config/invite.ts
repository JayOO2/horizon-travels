/**
 * Agent invite codes — members register with "invite code of your agent".
 * Super Admin creates codes per agent in Admin → Members.
 */
const CODES_KEY = 'travel_invite_codes'

export interface InviteCode {
  code: string
  /** Agent name / label */
  label: string
  active: boolean
  createdAt: string
  /** how many people used this agent code */
  usedCount: number
}

const DEFAULT_CODES: InviteCode[] = [
  {
    code: 'HORIZON-WORK-2026',
    label: 'Default agent',
    active: true,
    createdAt: new Date().toISOString(),
    usedCount: 0,
  },
]

export function loadInviteCodes(): InviteCode[] {
  try {
    const raw = localStorage.getItem(CODES_KEY)
    if (raw) {
      const list = JSON.parse(raw) as InviteCode[]
      if (Array.isArray(list) && list.length) return list
    }
  } catch {
    /* ignore */
  }
  localStorage.setItem(CODES_KEY, JSON.stringify(DEFAULT_CODES))
  return [...DEFAULT_CODES]
}

export function saveInviteCodes(list: InviteCode[]) {
  localStorage.setItem(CODES_KEY, JSON.stringify(list))
}

export function normalizeInviteCode(code: string) {
  return code.trim().toUpperCase().replace(/\s+/g, '')
}

export function isValidActiveInvite(code: string): boolean {
  const n = normalizeInviteCode(code)
  return loadInviteCodes().some((c) => c.active && normalizeInviteCode(c.code) === n)
}

export function markInviteUsed(code: string) {
  const n = normalizeInviteCode(code)
  const list = loadInviteCodes()
  const i = list.findIndex((c) => normalizeInviteCode(c.code) === n)
  if (i >= 0) {
    list[i] = { ...list[i], usedCount: (list[i].usedCount || 0) + 1 }
    saveInviteCodes(list)
  }
}
