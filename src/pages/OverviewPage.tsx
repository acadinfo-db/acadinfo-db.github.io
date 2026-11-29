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
import { activityScore, formatRelativeTime } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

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

  const leagueBreakdown = useMemo(() => {
    const order = ['Apex', 'Phoenix', 'Champions', 'Titans', 'Epic', 'Aspire']
    const counts = new Map<string, number>()
    for (const s of schoolStudents) {
      if (s.curr_league_name) {
        counts.set(
          s.curr_league_name,
          (counts.get(s.curr_league_name) || 0) + 1,
        )
      }
    }
    const entries = [...counts.entries()].sort((a, b) => {
      const ia = order.indexOf(a[0])
      const ib = order.indexOf(b[0])
      if (ia !== -1 && ib !== -1) return ia - ib
      if (ia !== -1) return -1
      if (ib !== -1) return 1
      return b[1] - a[1]
    })
    const totalWithLeague = entries.reduce((sum, [, c]) => sum + c, 0)
    return { entries, totalWithLeague }
  }, [schoolStudents])

  const economyStats = useMemo(() => {
    let lifetimeTotal = 0
    let balanceTotal = 0
    const withLifetime = schoolStudents.filter(
      (s) => s.total_earned_coins != null,
    )
    for (const s of withLifetime) {
      lifetimeTotal += s.total_earned_coins || 0
      balanceTotal += s.coins || 0
    }
    const topEarners = [...withLifetime]
      .sort((a, b) => (b.total_earned_coins || 0) - (a.total_earned_coins || 0))
      .slice(0, 5)
    return {
      count: withLifetime.length,
      lifetimeTotal,
      balanceTotal,
      spentTotal: Math.max(0, lifetimeTotal - balanceTotal),
      topEarners,
    }
  }, [schoolStudents])

  const schoolLabel =
    school === 'dpshar' ? 'Delhi Public School, Harni' : 'Cygnus World School'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="space-y-8"
    >
      {/* Editorial Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#EDEDF0]/[0.07] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#8B8B96]">Overview</p>
          <h1 className="mt-1 font-serif-display text-3xl tracking-tight text-[#EDEDF0] sm:text-4xl">
            {schoolLabel}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          {meta?.last_updated && (
            <Badge variant="muted">
              Synced {formatRelativeTime(meta.last_updated)}
            </Badge>
          )}
          <Button
            variant="default"
            size="sm"
            onClick={() => navigateToStudents({ status: 'all' })}
          >
            View All Records
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Architectural Broadsheet KPI Strip */}
      <div className="grid grid-cols-2 divide-y divide-[#EDEDF0]/[0.07] overflow-hidden rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <button
          type="button"
          onClick={() => navigateToStudents({ status: 'all' })}
          className="group p-5 text-left transition-colors hover:bg-[#EDEDF0]/[0.02] cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#8B8B96]">
            <span>Total Tracked</span>
            <Users className="h-3.5 w-3.5 text-[#A5B4FC]" />
          </div>
          <div className="mt-3 font-serif-display text-4xl tabular-nums text-[#EDEDF0]">
            {schoolStudents.length.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#55555F]">
            Across {sectionEntries.length} sections
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateToStudents({ status: 'active' })}
          className="group p-5 text-left transition-colors hover:bg-[#EDEDF0]/[0.02] cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#8B8B96]">
            <span>Active Now</span>
            <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div className="mt-3 font-serif-display text-4xl tabular-nums text-emerald-400">
            {activeCount.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#55555F]">
            {schoolStudents.length
              ? `${Math.round((activeCount / schoolStudents.length) * 100)}% of tracked`
              : '0%'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateToStudents({ status: 'archived' })}
          className="group p-5 text-left transition-colors hover:bg-[#EDEDF0]/[0.02] cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#8B8B96]">
            <span>Archived / Removed</span>
            <Archive className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <div className="mt-3 font-serif-display text-4xl tabular-nums text-amber-400">
            {archivedCount.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#55555F]">
            Retained with history
          </div>
        </button>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#8B8B96]">
            <span>Gems &amp; Coins</span>
            <Sparkles className="h-3.5 w-3.5 text-[#A5B4FC]" />
          </div>
          <div className="mt-3 font-serif-display text-4xl tabular-nums text-[#EDEDF0]">
            {(schoolStats?.gems_total || 0).toLocaleString()}
            <span className="ml-1.5 font-sans text-xs font-medium text-[#A5B4FC]">
              gems
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs text-amber-400/90 tabular-nums">
            <Coins className="h-3 w-3" />
            {(schoolStats?.coins_total || 0).toLocaleString()} coins
          </div>
        </div>
      </div>

      {/* Asymmetric Middle Spread: Class Distribution + Top 10 Leaderboard */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#EDEDF0]">
              Distribution by Class
            </h2>
            <span className="text-xs text-[#55555F]">Click to filter</span>
          </div>

          <div className="mt-6 space-y-3.5">
            {classEntries.length > 0 ? (
              classEntries.map(([cls, count]) => {
                const pct = (count / maxClassCount) * 100
                const share = schoolStudents.length
                  ? Math.round((count / schoolStudents.length) * 100)
                  : 0
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => navigateToStudents({ classNum: cls })}
                    className="group flex w-full items-center gap-3 text-left cursor-pointer"
                  >
                    <span className="w-16 text-xs font-medium text-[#8B8B96] group-hover:text-[#EDEDF0]">
                      Class {cls}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EDEDF0]/[0.06]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full rounded-full bg-[#6366F1] transition-colors group-hover:bg-[#818CF8]"
                      />
                    </div>
                    <span className="w-16 text-right text-xs tabular-nums text-[#C8C8D2]">
                      {count}{' '}
                      <span className="text-[10px] text-[#55555F]">
                        ({share}%)
                      </span>
                    </span>
                  </button>
                )
              })
            ) : (
              <p className="text-xs text-[#55555F]">No class data available.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#EDEDF0]">
                Top Performers
              </h2>
              <p className="mt-0.5 text-xs text-[#55555F]">
                Weighted by coins + (gems × 50)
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
                <tr className="border-b border-[#EDEDF0]/[0.07] text-[11px] font-medium text-[#55555F]">
                  <th className="pb-2.5 pr-2 sm:pr-3">Rank</th>
                  <th className="pb-2.5 pr-2 sm:pr-3">Student</th>
                  <th className="pb-2.5 pr-2 sm:pr-3">Section</th>
                  <th className="pb-2.5 pr-2 text-right sm:pr-3">Score</th>
                  <th className="hidden pb-2.5 text-right sm:table-cell">Gems</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDEDF0]/[0.05]">
                {leaderboard.map((s, idx) => (
                  <tr
                    key={s.username}
                    onClick={() => setSelectedStudent(s)}
                    className="cursor-pointer transition-colors hover:bg-[#EDEDF0]/[0.025]"
                  >
                    <td className="py-2.5 pr-2 font-serif-display text-base italic text-[#8B8B96] sm:pr-3">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 pr-2 sm:pr-3">
                      <span className="font-medium text-[#EDEDF0]">
                        {s.display_name}
                      </span>
                    </td>
                    <td className="py-2.5 pr-2 text-xs text-[#8B8B96] sm:pr-3">
                      {(s.section_name || '').replace('Class ', '')}
                    </td>
                    <td className="py-2.5 pr-2 text-right font-semibold tabular-nums text-[#EDEDF0] sm:pr-3">
                      {activityScore(s).toLocaleString()}
                    </td>
                    <td className="hidden py-2.5 text-right tabular-nums text-[#A5B4FC] sm:table-cell">
                      {(s.gems || 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Enriched Telemetry Row: League Distribution + Lifetime Coin Economy */}
      {(leagueBreakdown.entries.length > 0 || economyStats.count > 0) && (
        <div className="grid gap-6 lg:grid-cols-12">
          {leagueBreakdown.entries.length > 0 && (
            <div className="rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[#EDEDF0]">
                    League Distribution
                  </h2>
                  <p className="mt-0.5 text-xs text-[#55555F]">
                    {leagueBreakdown.totalWithLeague.toLocaleString()} ranked profiles
                  </p>
                </div>
                <span className="text-xs text-[#55555F]">Click to filter</span>
              </div>

              <div className="mt-5 space-y-3">
                {leagueBreakdown.entries.map(([league, count]) => {
                  const pct = leagueBreakdown.totalWithLeague
                    ? Math.max(4, Math.round((count / leagueBreakdown.totalWithLeague) * 100))
                    : 0
                  const share = leagueBreakdown.totalWithLeague
                    ? ((count / leagueBreakdown.totalWithLeague) * 100).toFixed(1)
                    : '0'
                  return (
                    <button
                      key={league}
                      type="button"
                      onClick={() => navigateToStudents({ league })}
                      className="group flex w-full items-center gap-3 text-left cursor-pointer"
                    >
                      <span className="w-24 text-xs font-medium text-[#C8C8D2] group-hover:text-white">
                        {league}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EDEDF0]/[0.06]">
                        <div
                          className="h-full rounded-full bg-[#6366F1] transition-colors group-hover:bg-[#818CF8]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-20 text-right text-xs tabular-nums text-[#C8C8D2]">
                        {count}{' '}
                        <span className="text-[10px] text-[#55555F]">
                          ({share}%)
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {economyStats.count > 0 && (
            <div className="rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[#EDEDF0]">
                    Lifetime Coins vs. Balance
                  </h2>
                  <p className="mt-0.5 text-xs text-[#55555F]">
                    Cumulative earned coins across {economyStats.count.toLocaleString()} active profiles
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 divide-x divide-[#EDEDF0]/[0.07] rounded-xl border border-[#EDEDF0]/[0.06] bg-[#07070A]">
                <div className="p-3.5">
                  <div className="text-[11px] text-[#8B8B96]">Lifetime Earned</div>
                  <div className="mt-1 text-lg font-semibold tabular-nums text-[#EDEDF0]">
                    {economyStats.lifetimeTotal.toLocaleString()}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] text-[#8B8B96]">Current Balance</div>
                  <div className="mt-1 text-lg font-semibold tabular-nums text-amber-400">
                    {economyStats.balanceTotal.toLocaleString()}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] text-[#8B8B96]">Spent / Converted</div>
                  <div className="mt-1 text-lg font-semibold tabular-nums text-[#A5B4FC]">
                    {economyStats.spentTotal.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="mt-4 divide-y divide-[#EDEDF0]/[0.05]">
                {economyStats.topEarners.map((s, idx) => (
                  <button
                    key={s.username}
                    type="button"
                    onClick={() => setSelectedStudent(s)}
                    className="flex w-full items-center justify-between py-2 text-left text-xs transition-colors hover:bg-[#EDEDF0]/[0.02] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-serif-display text-sm italic text-[#55555F]">
                        0{idx + 1}
                      </span>
                      <span className="truncate font-medium text-[#EDEDF0]">
                        {s.display_name}
                      </span>
                      <span className="text-[11px] text-[#55555F]">
                        {(s.section_name || '').replace('Class ', '')}
                      </span>
                    </div>
                    <span className="font-semibold tabular-nums text-amber-400 shrink-0">
                      {(s.total_earned_coins || 0).toLocaleString()} earned
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sections Matrix */}
      <div className="rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#EDEDF0]">
            Sections Index ({sectionEntries.length})
          </h2>
          <span className="text-xs text-[#55555F]">
            Select any section to filter students
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {sectionEntries.map(([sec, count]) => {
            const [cls, letPart] = sec.split('-')
            return (
              <button
                key={sec}
                type="button"
                onClick={() =>
                  navigateToStudents(
                    letPart ? { classNum: cls, section: letPart } : { section: sec },
                  )
                }
                className="inline-flex items-center gap-2 rounded-full border border-[#EDEDF0]/[0.08] bg-[#111116] px-3.5 py-1.5 text-xs font-medium text-[#C8C8D2] transition-colors hover:border-[#6366F1]/50 hover:bg-[#171720] hover:text-white cursor-pointer"
              >
                <span>{sec}</span>
                <span className="tabular-nums text-[#55555F]">{count}</span>
              </button>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
