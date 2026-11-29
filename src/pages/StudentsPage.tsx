import { motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCcw,
  Search,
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

type SortKey = 'display_name' | 'section_name' | '_score' | 'coins' | 'gems'

const STATUS_TABS: Array<{ id: 'all' | 'active' | 'archived'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'archived', label: 'Archived' },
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

  const sections = useMemo(
    () =>
      [
        ...new Set(
          schoolStudents
            .map((s) => (s.section_name || '').replace('Class ', ''))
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

  const statusCounts = useMemo(() => {
    const active = schoolStudents.filter(
      (s) => (s.status || 'active') === 'active',
    ).length
    return {
      all: schoolStudents.length,
      active,
      archived: schoolStudents.length - active,
    }
  }, [schoolStudents])

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    const list = schoolStudents.filter((s) => {
      const st = s.status || 'active'
      if (filters.status === 'active' && st !== 'active') return false
      if (filters.status === 'archived' && st === 'active') return false
      if (filters.classNum && String(s.class_num) !== filters.classNum)
        return false
      if (
        filters.section &&
        (s.section_name || '').replace('Class ', '') !== filters.section
      )
        return false
      if (filters.gender && s.gender !== filters.gender) return false
      if (q) {
        const isProt = isProtectedUser(s)
        const hay = [
          s.display_name,
          isProt ? null : s.username,
          s.section_name,
          isProt ? null : s.email,
          isProt ? null : s.phone_number,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      const val = (item: Student) => {
        if (sortKey === '_score') return activityScore(item)
        if (sortKey === 'coins') return item.coins || 0
        if (sortKey === 'gems') return item.gems || 0
        return (item[sortKey] || '').toLowerCase()
      }
      const va = val(a)
      const vb = val(b)
      if (va === vb) return 0
      return sortDesc ? (vb > va ? 1 : -1) : va > vb ? 1 : -1
    })
  }, [schoolStudents, filters, sortKey, sortDesc])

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
      setSortDesc(['_score', 'coins', 'gems'].includes(key))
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
    })
    setPage(1)
  }

  const hasActiveFilters =
    filters.query ||
    filters.status !== 'all' ||
    filters.classNum ||
    filters.section ||
    filters.gender

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#6E737D]">
            Workspace / Directory
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#F7F8F8]">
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
              exportStudentsCSV(filtered, `acad_INFO-${school}-students.csv`)
            }
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#0F1011] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Segmented Status Control */}
          <div className="relative inline-flex rounded-xl border border-white/[0.07] bg-[#08090A] p-1">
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
                  className={`relative z-10 flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active ? 'text-[#F7F8F8]' : 'text-[#8A8F98] hover:text-[#D0D6E0]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="status-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-lg border border-white/[0.08] bg-[#18191D]"
                    />
                  )}
                  <span>{tab.label}</span>
                  <span className="font-mono text-[10px] text-[#6E737D]">
                    {statusCounts[tab.id].toLocaleString()}
                  </span>
                </button>
              )
            })}
          </div>

          <span className="font-mono text-xs text-[#8A8F98]">
            {filtered.length.toLocaleString()} of{' '}
            {schoolStudents.length.toLocaleString()} shown
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E737D]" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => {
                setFilters((f) => ({ ...f, query: e.target.value }))
                setPage(1)
              }}
              placeholder="Search name, username, section, phone, email…"
              className="h-8 w-full rounded-lg border border-white/[0.08] bg-[#08090A] pl-8 pr-3 text-xs text-[#F7F8F8] placeholder:text-[#6E737D] focus:border-[#5E6AD2]/60 focus:outline-none focus:ring-2 focus:ring-[#5E6AD2]/30"
            />
          </div>

          <Select
            value={filters.classNum || 'all'}
            onValueChange={(v) => {
              setFilters((f) => ({ ...f, classNum: v === 'all' ? '' : v }))
              setPage(1)
            }}
          >
            <SelectTrigger className="w-[125px]">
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
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="All sections" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sections</SelectItem>
              {sections.map((sec) => (
                <SelectItem key={sec} value={sec}>
                  {sec}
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
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F1011]">
        {pageRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm font-medium text-[#D0D6E0]">
              No matching students
            </p>
            <p className="mt-1 text-xs text-[#6E737D]">
              Try clearing your search or status filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] bg-[#0B0C0E] font-mono text-[10px] uppercase tracking-wider text-[#6E737D]">
                  <th className="w-12 px-4 py-3">#</th>
                  <SortTh
                    label="Student"
                    active={sortKey === 'display_name'}
                    desc={sortDesc}
                    onClick={() => toggleSort('display_name')}
                  />
                  <SortTh
                    label="Section"
                    active={sortKey === 'section_name'}
                    desc={sortDesc}
                    onClick={() => toggleSort('section_name')}
                  />
                  <th className="hidden px-4 py-3 sm:table-cell">Status</th>
                  <SortTh
                    label="Score"
                    active={sortKey === '_score'}
                    desc={sortDesc}
                    align="right"
                    onClick={() => toggleSort('_score')}
                  />
                  <SortTh
                    label="Coins"
                    active={sortKey === 'coins'}
                    desc={sortDesc}
                    align="right"
                    className="hidden md:table-cell"
                    onClick={() => toggleSort('coins')}
                  />
                  <SortTh
                    label="Gems"
                    active={sortKey === 'gems'}
                    desc={sortDesc}
                    align="right"
                    onClick={() => toggleSort('gems')}
                  />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {pageRows.map((s, idx) => {
                  const rowNum = (safePage - 1) * pageSize + idx + 1
                  const st = getStatusMeta(s.status)
                  const isArchived = st.tone !== 'active'
                  const score = activityScore(s)
                  return (
                    <tr
                      key={s.username}
                      onClick={() => setSelectedStudent(s)}
                      className={`cursor-pointer transition-colors hover:bg-white/[0.03] ${
                        isArchived ? 'opacity-75 hover:opacity-100' : ''
                      }`}
                    >
                      <td className="px-4 py-3 font-mono text-[11px] text-[#6E737D]">
                        {rowNum}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#F7F8F8]">
                          {s.display_name}
                        </div>
                        <div className="font-mono text-[11px] text-[#6E737D]">
                          {isProtectedUser(s) ? '••••••••' : s.username}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#D0D6E0]">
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
                      <td className="px-4 py-3 text-right font-mono font-medium tabular-nums text-[#F7F8F8]">
                        {score.toLocaleString()}
                      </td>
                      <td className="hidden px-4 py-3 text-right font-mono tabular-nums text-amber-400 md:table-cell">
                        {(s.coins || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#818CF8]">
                        {(s.gems || 0).toLocaleString()}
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
        <div className="flex items-center justify-between text-xs text-[#8A8F98]">
          <span className="font-mono">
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
    <th
      onClick={onClick}
      className={`cursor-pointer select-none px-4 py-3 transition-colors hover:text-[#D0D6E0] ${
        align === 'right' ? 'text-right' : 'text-left'
      } ${active ? 'text-[#F7F8F8]' : ''} ${className}`}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {active &&
          (desc ? (
            <ArrowDown className="h-3 w-3 text-[#5E6AD2]" />
          ) : (
            <ArrowUp className="h-3 w-3 text-[#5E6AD2]" />
          ))}
      </span>
    </th>
  )
}
