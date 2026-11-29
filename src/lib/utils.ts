import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Student, StudentStatus } from '@/types/acad'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function activityScore(s: Pick<Student, 'coins' | 'gems'>): number {
  return (s.coins || 0) + (s.gems || 0) * 50
}

/** Returns true for Anirudh Gupta's record — phone, email, and user ID are strictly protected. */
export function isProtectedUser(s: Student | null | undefined): boolean {
  if (!s) return false
  const name = (s.display_name || '').trim().toLowerCase()
  const first = (s.first_name || '').trim().toLowerCase()
  const last = (s.last_name || '').trim().toLowerCase()
  const u = (s.username || '').trim().toLowerCase()
  const sid = s.student_id

  if (name.includes('anirudh') && name.includes('gupta')) return true
  if (first === 'anirudh' && last.includes('gupta')) return true
  if (u === 'dpshar0560') return true
  if (sid === 21291) return true
  return false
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
      return { label: 'Pass Changed', tone: 'caution' }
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

export function wordFuzzyScore(term: string, target: string): number {
  if (!term || !target) return 0
  const q = term.toLowerCase().trim()
  const t = target.toLowerCase().trim()

  if (t === q) return 500
  if (t.startsWith(q)) return 300
  if (t.includes(q)) return 200

  const words = t.split(/[\s,.-]+/)
  let maxScore = 0

  for (const word of words) {
    if (!word) continue
    if (word === q) return 400
    if (word.startsWith(q)) return 250
    if (word.includes(q)) return 150

    let qIdx = 0
    let wIdx = 0
    let consec = 0
    let score = 0
    while (qIdx < q.length && wIdx < word.length) {
      if (q[qIdx] === word[wIdx]) {
        score += 10 + consec * 5
        if (wIdx === 0) score += 20
        consec++
        qIdx++
      } else {
        consec = 0
      }
      wIdx++
    }
    if (qIdx === q.length) {
      const density = q.length / word.length
      score = Math.round(score * (1 + density))
      if (score > maxScore) maxScore = score
    }
  }

  return maxScore
}

export function studentFuzzyScore(query: string, s: Student): number {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return 1

  const isProt = isProtectedUser(s)
  const fields: Array<{ val: string | null | undefined; weight: number }> = [
    { val: s.display_name, weight: 4.0 },
    { val: isProt ? null : s.username, weight: 3.0 },
    { val: s.section_name, weight: 2.5 },
    { val: s.subjects, weight: 1.8 },
    { val: isProt ? null : s.phone_number, weight: 2.0 },
    { val: isProt ? null : s.email, weight: 2.0 },
  ]

  let totalScore = 0
  for (const term of terms) {
    let termMatched = false
    let termScore = 0
    for (const { val, weight } of fields) {
      if (!val) continue
      const sc = wordFuzzyScore(term, String(val))
      if (sc > 40) {
        termMatched = true
        termScore += sc * weight
      }
    }
    if (!termMatched) return 0
    totalScore += termScore
  }
  return totalScore
}

export function exportStudentsCSV(data: Student[], filename: string) {
  if (!data.length) return
  const keys = Object.keys(data[0]) as Array<keyof Student>
  const rows = data.map((orig) => {
    const r = isProtectedUser(orig)
      ? {
          ...orig,
          phone_number: '',
          email: '',
          student_id: '' as unknown as number,
          student_refer_code: '',
          username: '••••••••',
        }
      : orig
    return keys
      .map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`)
      .join(',')
  })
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
