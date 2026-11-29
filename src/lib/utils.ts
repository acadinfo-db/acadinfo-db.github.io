import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Student, StudentStatus } from '@/types/acad'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function activityScore(s: Pick<Student, 'coins' | 'gems'>): number {
  return (s.coins || 0) + (s.gems || 0) * 50
}

export function isProtectedUser(s: Student | null | undefined): boolean {
  if (!s?.display_name) return false
  return s.display_name.trim().toLowerCase() === 'anirudh kumar gupta'
}

export function censorPhone(phone: string | null | undefined): string | null {
  if (!phone) return null
  return '••••••••' + phone.slice(-2)
}

export function censorEmail(email: string | null | undefined): string | null {
  if (!email) return null
  const at = email.indexOf('@')
  if (at < 0) return '••••'
  const local = email.slice(0, at)
  const domain = email.slice(at)
  const show = Math.max(1, Math.min(2, local.length - 1))
  return local.slice(0, show) + '•'.repeat(Math.max(local.length - show, 3)) + domain
}

export function censorPassword(pwd: string | null | undefined): string | null {
  if (!pwd) return null
  return '•'.repeat(Math.max(pwd.length, 8))
}

export function formatGender(g: string | null | undefined): string {
  const map: Record<string, string> = {
    male: 'Male',
    female: 'Female',
    prefer_not_to_say: 'Not set',
    not_set: 'Not set',
  }
  return (g && map[g]) || g || 'Not set'
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return '—'
  }
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return ''
  try {
    const diffMs = Date.now() - new Date(iso).getTime()
    const mins = Math.floor(diffMs / 60000)
    const hrs = Math.floor(diffMs / 3600000)
    const days = Math.floor(hrs / 24)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    if (hrs < 24) return `${hrs}h ago`
    return `${days}d ago`
  } catch {
    return ''
  }
}

export function getStatusMeta(status?: StudentStatus): {
  label: string
  tone: 'active' | 'caution' | 'danger'
} {
  switch (status) {
    case 'password_changed':
      return { label: 'Pwd Changed', tone: 'caution' }
    case 'unreachable':
      return { label: 'Unreachable', tone: 'caution' }
    case 'removed':
      return { label: 'Removed', tone: 'danger' }
    case 'archived':
      return { label: 'Archived', tone: 'caution' }
    default:
      return { label: 'Active', tone: 'active' }
  }
}

export function exportStudentsCSV(data: Student[], filename: string) {
  if (!data.length) return
  const keys = Object.keys(data[0]) as Array<keyof Student>
  const rows = data.map((r) =>
    keys
      .map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`)
      .join(','),
  )
  const blob = new Blob([keys.join(',') + '\n' + rows.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
