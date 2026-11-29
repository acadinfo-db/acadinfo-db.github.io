import { motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useWorkspace } from '@/context/WorkspaceContext'
import {
  activityScore,
  exportStudentsCSV,
  formatGender,
  formatShortDate,
  getStatusMeta,
  isProtectedUser,
  studentFuzzyScore,
} from '@/lib/utils'
import type { Student } from '@/types/acad'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type SortKey =
  | 'relevance'
  | 'display_name'
  | 'section_name'
  | 'league'
  | '_score'
  | 'coins'
  | 'gems'
  | 'total_earned_coins'
  | 'ally_queries_used'
  | 'last_seen'

const LEAGUE_RANK: Record<string, number> = {
  Apex: 6,
  Phoenix: 5,
  Champions: 4,
  Titans: 3,
  Epic: 2,
  Aspire: 1,
}

const STATUS_TABS: Array<{
  id: 'all' | 'active' | 'password_changed' | 'removed' | 'archived'
  label: string
}> = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'password_changed', label: 'Pass Changed' },
  { id: 'removed', label: 'Removed' },
  { id: 'archived', label: 'All Archived' },
]

export function StudentsPage() {
  const {
    school,
    schoolStudents,
    filters,
    setFilters,
    setSelectedStudent,
  } = useWorkspace()

  const [sortKey, setSortKey] = useState<SortKey>('display_name')
  const [sortDesc, setSortDesc] = useState(false)
  const [fuzzyEnabled, setFuzzyEnabled] = useState(true)
  const [page, setPage] = useState(1)
  const pageSize = 50

  const classes = useMemo(
    () =>
      [
        ...new Set(
          schoolStudents
            .map((s) => s.class_num)
            .filter((v): v is number => v != null),
        ),
      ].sort((a, b) => a - b),
    [schoolStudents],
  )

  // Separate Section Letters (A, B, C...) independent of Class number
  const sectionLetters = useMemo(
    () =>
      [
        ...new Set(
          schoolStudents
            .map(
              (s) =>
                s.section_letter ||
                (s.section_name || '').replace('Class ', '').split('-')[1] ||
                '',
            )
            .filter(Boolean),
        ),
      ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    [schoolStudents],
  )

  const genders = useMemo(
    () =>
      [
        ...new Set(schoolStudents.map((s) => s.gender).filter(Boolean)),
      ].sort(),
    [schoolStudents],
  )

  const leagues = useMemo(
    () =>
      [
        ...new Set(
          schoolStudents
            .map((s) => s.curr_league_name)
            .filter((v): v is string => Boolean(v)),
        ),
      ].sort(),
    [schoolStudents],
  )

  const statusCounts = useMemo(() => {
    let active = 0
    let password_changed = 0
    let removed = 0
    for (const s of schoolStudents) {
      const st = s.status || 'active'
      if (st === 'active') active++
      else if (st === 'password_changed') password_changed++
      else if (st === 'removed') removed++
    }
    return {
      all: schoolStudents.length,
      active,
      password_changed,
      removed,
      archived: schoolStudents.length - active,
    }
  }, [schoolStudents])

  const filtered = useMemo(() => {
    const q = filters.query.trim()
    const scored: Array<{ student: Student; rel: number }> = []

    for (const s of schoolStudents) {
      const st = s.status || 'active'
      if (filters.status === 'active' && st !== 'active') continue
      if (filters.status === 'archived' && st === 'active') continue
      if (filters.status === 'password_changed' && st !== 'password_changed')
        continue
      if (filters.status === 'removed' && st !== 'removed') continue
      if (filters.status === 'unreachable' && st !== 'unreachable') continue

      if (filters.classNum && String(s.class_num) !== filters.classNum)
        continue

      if (filters.section) {
        const letter =
          s.section_letter ||
          (s.section_name || '').replace('Class ', '').split('-')[1] ||
          ''
        const fullSec = (s.section_name || '').replace('Class ', '')
        if (letter !== filters.section && fullSec !== filters.section) continue
      }

      if (filters.gender && s.gender !== filters.gender) continue
      if (filters.league && s.curr_league_name !== filters.league) continue

      const isProt = isProtectedUser(s)
      if (filters.contact === 'phone' && (isProt || !s.phone_number)) continue
      if (filters.contact === 'email' && (isProt || !s.email)) continue

      let rel = 1
      if (q) {
        if (fuzzyEnabled) {
          rel = studentFuzzyScore(q, s)
          if (rel <= 0) continue
        } else {
          const ql = q.toLowerCase()
          const hay = [
            s.display_name,
            isProt ? null : s.username,
            s.section_name,
            s.subjects,
            isProt ? null : s.email,
            isProt ? null : s.phone_number,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
          if (!hay.includes(ql)) continue
        }
      }

      scored.push({ student: s, rel })
    }

    const effectiveKey: SortKey =
      q && sortKey === 'display_name' && !sortDesc ? 'relevance' : sortKey

    scored.sort((a, b) => {
      if (effectiveKey === 'relevance') {
        if (b.rel !== a.rel) return b.rel - a.rel
      }
      const val = (item: Student): string | number => {
        if (effectiveKey === '_score') return activityScore(item)
        if (effectiveKey === 'coins') return item.coins || 0
        if (effectiveKey === 'gems') return item.gems || 0
        if (effectiveKey === 'total_earned_coins')
          return item.total_earned_coins || 0
        if (effectiveKey === 'ally_queries_used')
          return item.ally_queries_used || 0
        if (effectiveKey === 'league') {
          const lr = item.curr_league_name
            ? LEAGUE_RANK[item.curr_league_name] || 0
            : -1
          const tier = item.curr_tier_num ?? 0
          return lr * 100 + tier
        }
        if (effectiveKey === 'last_seen') return item.last_seen || ''
        if (effectiveKey === 'section_name') {
          const cls = item.class_num ?? 99
          const letP = item.section_letter || ''
          return `${String(cls).padStart(2, '0')}-${letP}`
        }
        return (item.display_name || '').toLowerCase()
      }
      const va = val(a.student)
      const vb = val(b.student)
      if (va === vb) return 0
      return sortDesc ? (vb > va ? 1 : -1) : va > vb ? 1 : -1
    })

    return scored.map((x) => x.student)
  }, [schoolStudents, filters, sortKey, sortDesc, fuzzyEnabled])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  )

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDesc((d) => !d)
    } else {
      setSortKey(key)
      setSortDesc(
        [
          '_score',
          'league',
          'coins',
          'gems',
          'total_earned_coins',
          'ally_queries_used',
          'last_seen',
          'relevance',
        ].includes(key),
      )
    }
    setPage(1)
  }

  function resetAll() {
    setFilters({
      query: '',
      status: 'all',
      classNum: '',
      section: '',
      gender: '',
      contact: '',
      league: '',
    })
    setSortKey('display_name')
    setSortDesc(false)
    setPage(1)
  }

  const hasActiveFilters =
    filters.query ||
    filters.status !== 'all' ||
    filters.classNum ||
    filters.section ||
    filters.gender ||
    filters.contact ||
    filters.league

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#EDEDF0]/[0.07] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#8B8B96]">Directory</p>
          <h1 className="mt-1 font-serif-display text-3xl tracking-tight text-[#EDEDF0] sm:text-4xl">
            Students
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetAll}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportStudentsCSV(filtered, `acadinfo-${school}-students.csv`)
            }
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filter Workstation */}
      <div className="flex flex-col gap-3.5 rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Segmented Status Control */}
          <div className="relative flex flex-wrap gap-1 rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#050507] p-1">
            {STATUS_TABS.map((tab) => {
              const active = filters.status === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilters((f) => ({ ...f, status: tab.id }))
                    setPage(1)
                  }}
                  className={`relative z-10 flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active ? 'text-[#EDEDF0]' : 'text-[#8B8B96] hover:text-[#EDEDF0]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="status-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-xl border border-[#EDEDF0]/10 bg-[#14141B]"
                    />
                  )}
                  <span>{tab.label}</span>
                  <span className="text-[11px] tabular-nums text-[#55555F]">
                    {statusCounts[tab.id].toLocaleString()}
                  </span>
                </button>
              )
            })}
          </div>

          <span className="text-xs tabular-nums text-[#8B8B96]">
            {filtered.length.toLocaleString()} of{' '}
            {schoolStudents.length.toLocaleString()} shown
          </span>
        </div>

        {/* Search + Fuzzy Toggle + Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[230px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#55555F]" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => {
                setFilters((f) => ({ ...f, query: e.target.value }))
                setPage(1)
              }}
              placeholder="Fuzzy search name, section, subject, phone, email…"
              className="h-8 w-full rounded-lg border border-[#EDEDF0]/[0.08] bg-[#050507] pl-8 pr-20 text-xs text-[#EDEDF0] placeholder:text-[#55555F] focus:border-[#6366F1]/60 focus:outline-none focus:ring-2 focus:ring-[#6366F1]/25"
            />
            <button
              type="button"
              onClick={() => setFuzzyEnabled((v) => !v)}
              title="Toggle fuzzy matching"
              className={`absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                fuzzyEnabled
                  ? 'bg-[#6366F1]/20 text-[#A5B4FC] border border-[#6366F1]/30'
                  : 'bg-[#14141B] text-[#8B8B96] border border-[#EDEDF0]/[0.08]'
              }`}
            >
              <Sparkles className="h-2.5 w-2.5" />
              Fuzzy
            </button>
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-1.5">
            <Select
              value={sortKey}
              onValueChange={(v) => {
                const k = v as SortKey
                setSortKey(k)
                setSortDesc(
                  [
                    '_score',
                    'league',
                    'coins',
                    'gems',
                    'total_earned_coins',
                    'ally_queries_used',
                    'last_seen',
                    'relevance',
                  ].includes(k),
                )
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[145px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="display_name">Sort: Name</SelectItem>
                <SelectItem value="_score">Sort: Score</SelectItem>
                <SelectItem value="league">Sort: League</SelectItem>
                <SelectItem value="gems">Sort: Gems</SelectItem>
                <SelectItem value="coins">Sort: Coins</SelectItem>
                <SelectItem value="total_earned_coins">Sort: Lifetime Coins</SelectItem>
                <SelectItem value="ally_queries_used">Sort: Ally AI</SelectItem>
                <SelectItem value="section_name">Sort: Class &amp; Sec</SelectItem>
                <SelectItem value="last_seen">Sort: Last Seen</SelectItem>
                <SelectItem value="relevance">Sort: Relevance</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="secondary"
              size="icon"
              onClick={() => setSortDesc((d) => !d)}
              title={sortDesc ? 'Descending' : 'Ascending'}
              aria-label="Toggle sort direction"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-[#A5B4FC]" />
            </Button>
          </div>
        </div>

        {/* Separate Class, Section, Gender, Contact & League Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={filters.classNum || 'all'}
            onValueChange={(v) => {
              setFilters((f) => ({ ...f, classNum: v === 'all' ? '' : v }))
              setPage(1)
            }}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="All classes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All classes</SelectItem>
              {classes.map((c) => (
                <SelectItem key={c} value={String(c)}>
                  Class {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.section || 'all'}
            onValueChange={(v) => {
              setFilters((f) => ({ ...f, section: v === 'all' ? '' : v }))
              setPage(1)
            }}
          >
            <SelectTrigger className="w-[125px]">
              <SelectValue placeholder="All sections" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sections</SelectItem>
              {sectionLetters.map((sec) => (
                <SelectItem key={sec} value={sec}>
                  Section {sec}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.gender || 'all'}
            onValueChange={(v) => {
              setFilters((f) => ({ ...f, gender: v === 'all' ? '' : v }))
              setPage(1)
            }}
          >
            <SelectTrigger className="w-[125px]">
              <SelectValue placeholder="All genders" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All genders</SelectItem>
              {genders.map((g) => (
                <SelectItem key={g} value={g}>
                  {formatGender(g)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.contact || 'all'}
            onValueChange={(v) => {
              setFilters((f) => ({
                ...f,
                contact: v === 'all' ? '' : (v as 'phone' | 'email'),
              }))
              setPage(1)
            }}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Any contact" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any contact</SelectItem>
              <SelectItem value="phone">Has Phone</SelectItem>
              <SelectItem value="email">Has Email</SelectItem>
            </SelectContent>
          </Select>

          {leagues.length > 0 && (
            <Select
              value={filters.league || 'all'}
              onValueChange={(v) => {
                setFilters((f) => ({ ...f, league: v === 'all' ? '' : v }))
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[135px]">
                <SelectValue placeholder="All leagues" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All leagues</SelectItem>
                {leagues.map((lg) => (
                  <SelectItem key={lg} value={lg}>
                    {lg}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F]">
        {pageRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm font-medium text-[#C8C8D2]">
              No matching students
            </p>
            <p className="mt-1 text-xs text-[#55555F]">
              Try clearing your search or status filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EDEDF0]/[0.07] bg-[#08080C] text-[11px] font-medium text-[#55555F]">
                  <th className="hidden w-12 px-4 py-3 sm:table-cell">#</th>
                  <SortTh
                    label="Student"
                    active={sortKey === 'display_name'}
                    desc={sortDesc}
                    onClick={() => toggleSort('display_name')}
                  />
                  <SortTh
                    label="Class / Sec"
                    active={sortKey === 'section_name'}
                    desc={sortDesc}
                    onClick={() => toggleSort('section_name')}
                  />
                  <th className="hidden px-4 py-3 sm:table-cell">Status</th>
                  <SortTh
                    label="League"
                    active={sortKey === 'league'}
                    desc={sortDesc}
                    className="hidden md:table-cell"
                    onClick={() => toggleSort('league')}
                  />
                  <SortTh
                    label="Score"
                    active={sortKey === '_score'}
                    desc={sortDesc}
                    align="right"
                    onClick={() => toggleSort('_score')}
                  />
                  <SortTh
                    label="Gems / Coins"
                    active={sortKey === 'gems' || sortKey === 'coins'}
                    desc={sortDesc}
                    align="right"
                    onClick={() => toggleSort('gems')}
                  />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDEDF0]/[0.05]">
                {pageRows.map((s, idx) => {
                  const rowNum = (safePage - 1) * pageSize + idx + 1
                  const st = getStatusMeta(s.status)
                  const isArchived = st.tone !== 'active'
                  const score = activityScore(s)
                  return (
                    <tr
                      key={s.username}
                      onClick={() => setSelectedStudent(s)}
                      className={`cursor-pointer transition-colors hover:bg-[#EDEDF0]/[0.025] ${
                        isArchived ? 'opacity-70 hover:opacity-100' : ''
                      }`}
                    >
                      <td className="hidden px-4 py-3 tabular-nums text-[11px] text-[#55555F] sm:table-cell">
                        {rowNum}
                      </td>
                      <td className="px-3 py-3 sm:px-4">
                        <div className="font-medium text-[#EDEDF0]">
                          {s.display_name}
                        </div>
                        <div className="text-[11px] text-[#55555F]">
                          {isProtectedUser(s) ? '••••••••' : s.username}
                        </div>
                      </td>
                      <td className="px-2.5 py-3 text-[11px] text-[#C8C8D2] sm:px-4">
                        {(s.section_name || '—').replace('Class ', '')}
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        {isArchived ? (
                          <Badge
                            variant={
                              st.tone === 'danger' ? 'danger' : 'caution'
                            }
                          >
                            {st.label} · {formatShortDate(s.last_seen)}
                          </Badge>
                        ) : (
                          <Badge variant="positive">Active</Badge>
                        )}
                      </td>
                      <td className="hidden px-4 py-3 text-xs md:table-cell">
                        {s.curr_league_name ? (
                          <span className="text-[#C8C8D2]">
                            {s.curr_league_name}
                            {s.curr_tier_num != null && (
                              <span className="ml-1 text-[11px] text-[#55555F]">
                                · T{s.curr_tier_num}
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-[#55555F]">—</span>
                        )}
                      </td>
                      <td className="px-2.5 py-3 text-right font-semibold tabular-nums text-[#EDEDF0] sm:px-4">
                        {score.toLocaleString()}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums sm:px-4">
                        <span className="font-medium text-[#A5B4FC]">
                          {(s.gems || 0).toLocaleString()}g
                        </span>
                        <span className="mx-1 text-[#55555F]">·</span>
                        <span className="text-amber-400">
                          {(s.coins || 0).toLocaleString()}c
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#8B8B96]">
          <span className="tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </motion.div>
  )
}

function SortTh({
  label,
  active,
  desc,
  align = 'left',
  className = '',
  onClick,
}: {
  label: string
  active: boolean
  desc: boolean
  align?: 'left' | 'right'
  className?: string
  onClick: () => void
}) {
  return (
    <th className={`px-2.5 py-3 sm:px-4 ${align === 'right' ? 'text-right' : ''} ${className}`}>
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 font-medium transition-colors hover:text-[#EDEDF0] cursor-pointer ${
          active ? 'text-[#EDEDF0]' : 'text-[#55555F]'
        }`}
      >
        <span>{label}</span>
        {active &&
          (desc ? (
            <ArrowDown className="h-3 w-3 text-[#6366F1]" />
          ) : (
            <ArrowUp className="h-3 w-3 text-[#6366F1]" />
          ))}
      </button>
    </th>
  )
}
