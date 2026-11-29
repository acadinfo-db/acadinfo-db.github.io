import { motion } from 'framer-motion'
import {
  Archive,
  ArrowUpRight,
  Coins,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react'
import { useMemo } from 'react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { activityScore, formatRelativeTime, getStatusMeta } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SpotlightCard } from '@/components/ui/spotlight-card'

export function OverviewPage() {
  const {
    school,
    schoolStudents,
    schoolStats,
    meta,
    navigateToStudents,
    setSelectedStudent,
  } = useWorkspace()

  const activeCount = useMemo(
    () =>
      schoolStudents.filter((s) => (s.status || 'active') === 'active').length,
    [schoolStudents],
  )
  const archivedCount = schoolStudents.length - activeCount

  const classEntries = useMemo(() => {
    const cc = schoolStats?.class_counts || {}
    return Object.entries(cc).sort((a, b) => Number(a[0]) - Number(b[0]))
  }, [schoolStats])

  const maxClassCount = useMemo(
    () => Math.max(...classEntries.map(([, c]) => c), 1),
    [classEntries],
  )

  const sectionEntries = useMemo(() => {
    const sc = schoolStats?.section_counts || {}
    return Object.entries(sc).sort((a, b) =>
      a[0].localeCompare(b[0], undefined, { numeric: true }),
    )
  }, [schoolStats])

  const leaderboard = useMemo(
    () =>
      [...schoolStudents]
        .sort((a, b) => activityScore(b) - activityScore(a))
        .slice(0, 10),
    [schoolStudents],
  )

  const schoolLabel = school === 'dpshar' ? 'DPS Harni' : 'Cygnus World School'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#6E737D]">
            Workspace / Overview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#F7F8F8]">
            {schoolLabel}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {meta?.last_updated && (
            <Badge variant="muted">
              SYNCED {formatRelativeTime(meta.last_updated).toUpperCase()}
            </Badge>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigateToStudents({ status: 'all' })}
          >
            View All Records
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* 4-Card Bento KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SpotlightCard
          className="cursor-pointer p-4 sm:p-5"
          onClick={() => navigateToStudents({ status: 'all' })}
        >
          <div className="flex items-center justify-between text-xs text-[#8A8F98]">
            <span>Total Tracked</span>
            <Users className="h-3.5 w-3.5 text-[#818CF8]" />
          </div>
          <div className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#F7F8F8]">
            {schoolStudents.length.toLocaleString()}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#6E737D]">
            {sectionEntries.length} sections
          </div>
        </SpotlightCard>

        <SpotlightCard
          className="cursor-pointer p-4 sm:p-5"
          onClick={() => navigateToStudents({ status: 'active' })}
        >
          <div className="flex items-center justify-between text-xs text-[#8A8F98]">
            <span>Active Now</span>
            <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div className="mt-3 font-mono text-2xl font-semibold tabular-nums text-emerald-400">
            {activeCount.toLocaleString()}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#6E737D]">
            {schoolStudents.length
              ? `${Math.round((activeCount / schoolStudents.length) * 100)}% of tracked`
              : '0%'}
          </div>
        </SpotlightCard>

        <SpotlightCard
          className="cursor-pointer p-4 sm:p-5"
          onClick={() => navigateToStudents({ status: 'archived' })}
        >
          <div className="flex items-center justify-between text-xs text-[#8A8F98]">
            <span>Archived / Removed</span>
            <Archive className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <div className="mt-3 font-mono text-2xl font-semibold tabular-nums text-amber-400">
            {archivedCount.toLocaleString()}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#6E737D]">
            Retained with last-seen
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#8A8F98]">
            <span>Gems &amp; Coins</span>
            <Sparkles className="h-3.5 w-3.5 text-[#818CF8]" />
          </div>
          <div className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#F7F8F8]">
            {(schoolStats?.gems_total || 0).toLocaleString()}
            <span className="ml-1 text-xs font-normal text-[#818CF8]">g</span>
          </div>
          <div className="mt-1 flex items-center gap-1 font-mono text-[11px] text-amber-400/90">
            <Coins className="h-3 w-3" />
            {(schoolStats?.coins_total || 0).toLocaleString()} coins
          </div>
        </SpotlightCard>
      </div>

      {/* Asymmetric Middle Bento: Class Distribution + Top 10 Leaderboard */}
      <div className="grid gap-4 lg:grid-cols-12">
        <SpotlightCard className="p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-[#F7F8F8]">
              Distribution by Class
            </h2>
            <span className="font-mono text-[11px] text-[#6E737D]">
              Click to filter
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {classEntries.length > 0 ? (
              classEntries.map(([cls, count]) => {
                const pct = (count / maxClassCount) * 100
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => navigateToStudents({ classNum: cls })}
                    className="group flex w-full items-center gap-3 text-left cursor-pointer"
                  >
                    <span className="w-16 font-mono text-xs text-[#8A8F98] group-hover:text-[#F7F8F8]">
                      Class {cls}
                    </span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full rounded-full bg-[#5E6AD2] group-hover:bg-[#727EE6]"
                      />
                    </div>
                    <span className="w-10 text-right font-mono text-xs tabular-nums text-[#D0D6E0]">
                      {count}
                    </span>
                  </button>
                )
              })
            ) : (
              <p className="text-xs text-[#6E737D]">No class data available.</p>
            )}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-[#F7F8F8]">
                Top Performers
              </h2>
              <p className="mt-0.5 font-mono text-[11px] text-[#6E737D]">
                score = coins + (gems × 50)
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateToStudents()}
            >
              Full Directory
            </Button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] font-mono text-[10px] uppercase tracking-wider text-[#6E737D]">
                  <th className="pb-2 pr-3">#</th>
                  <th className="pb-2 pr-3">Student</th>
                  <th className="pb-2 pr-3">Section</th>
                  <th className="pb-2 pr-3 text-right">Score</th>
                  <th className="pb-2 text-right">Gems</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {leaderboard.map((s, idx) => {
                  const st = getStatusMeta(s.status)
                  return (
                    <tr
                      key={s.username}
                      onClick={() => setSelectedStudent(s)}
                      className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-[#6E737D]">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#F7F8F8]">
                            {s.display_name}
                          </span>
                          {st.tone !== 'active' && (
                            <Badge variant="caution">{st.label}</Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-[#8A8F98]">
                        {(s.section_name || '').replace('Class ', '')}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono font-medium tabular-nums text-[#F7F8F8]">
                        {activityScore(s).toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-[#818CF8]">
                        {(s.gems || 0).toLocaleString()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </SpotlightCard>
      </div>

      {/* Section Matrix */}
      <SpotlightCard className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-[#F7F8F8]">
            Sections Matrix ({sectionEntries.length})
          </h2>
          <span className="font-mono text-[11px] text-[#6E737D]">
            Click any section to inspect students
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {sectionEntries.map(([sec, count]) => (
            <button
              key={sec}
              type="button"
              onClick={() => navigateToStudents({ section: sec })}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-[#141517] px-3 py-1.5 font-mono text-xs text-[#D0D6E0] transition-colors hover:border-[#5E6AD2]/50 hover:bg-[#191B20] hover:text-white cursor-pointer"
            >
              <span>{sec}</span>
              <span className="text-[#6E737D]">{count}</span>
            </button>
          ))}
        </div>
      </SpotlightCard>
    </motion.div>
  )
}
