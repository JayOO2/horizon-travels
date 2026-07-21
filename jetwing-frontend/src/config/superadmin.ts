/**
 * Single Super Admin — only this account can open /admin/*
 * Members use /login + /register only (earn + withdraw).
 *
 * Change email/password here before production deploy.
 * Later: move to env vars / secure backend auth.
 */
/** UI defaults only — real auth is MongoDB via API */
export const SUPERADMIN = {
  id: 'superadmin-1',
  email: 'superadmin@horizontravels.lk',
  password: 'SuperAdmin@2026',
  firstName: 'Super',
  lastName: 'Admin',
} as const

export function isSuperAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === SUPERADMIN.email.toLowerCase()
}

export function verifySuperAdmin(email: string, password: string): boolean {
  return (
    email.trim().toLowerCase() === SUPERADMIN.email.toLowerCase() &&
    password === SUPERADMIN.password
  )
}
