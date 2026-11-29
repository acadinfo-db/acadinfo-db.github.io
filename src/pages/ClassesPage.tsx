import { motion } from 'framer-motion'
import { ArrowUpRight, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { activityScore } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { SpotlightCard } from '@/components/ui/spotlight-card'

export function ClassesPage() {
  const { schoolStudents, navigateToStudents, setSelectedStudent } =
    useWorkspace()
  const [query, setQuery] = useState('')

  const sections = useMemo(() => {
    const map = new Map<string, typeof schoolStudents>()
    for (const s of schoolStudents) {
      const sec = (s.section_name || '').replace('Class ', '')
      if (!sec) continue
      const list = map.get(sec) || []
      list.push(s)
      map.set(sec, list)
    }

    const q = query.trim().toLowerCase()
    return [...map.entries()]
      .filter(([sec]) => !q || sec.toLowerCase().includes(q))
      .sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))
  }, [schoolStudents, query])

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#6E737D]">
            Workspace / Structure
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#F7F8F8]">
            Classes &amp; Sections
          </h1>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E737D]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter section (e.g. 10-A)…"
            className="h-8 w-full rounded-lg border border-white/[0.08] bg-[#0F1011] pl-8 pr-3 text-xs text-[#F7F8F8] placeholder:text-[#6E737D] focus:border-[#5E6AD2]/60 focus:outline-none focus:ring-2 focus:ring-[#5E6AD2]/30"
          />
        </div>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.07] bg-[#0F1011] py-16 text-center text-xs text-[#6E737D]">
          No sections found.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map(([sec, list]) => {
            const active = list.filter(
              (s) => (s.status || 'active') === 'active',
            ).length
            const avgGems = Math.round(
              list.reduce((sum, s) => sum + (s.gems || 0), 0) / list.length,
            )
            const totalCoins = list.reduce((sum, s) => sum + (s.coins || 0), 0)
            const top = [...list].sort(
              (a, b) => activityScore(b) - activityScore(a),
            )[0]

            return (
              <SpotlightCard key={sec} className="p-4">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => navigateToStudents({ section: sec })}
                    className="group flex items-center gap-1.5 font-mono text-sm font-semibold text-[#F7F8F8] hover:text-[#A5B4FC] cursor-pointer"
                  >
                    <span>{sec}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#6E737D] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A5B4FC]" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="default">{list.length} total</Badge>
                    {active > 0 && (
                      <Badge variant="positive">{active} active</Badge>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] bg-[#0B0C0E] p-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#6E737D]">
                      Avg Gems
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#818CF8]">
                      {avgGems.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#6E737D]">
                      Total Coins
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-amber-400">
                      {totalCoins.toLocaleString()}
                    </div>
                  </div>
                </div>

                {top && (
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(top)}
                    className="mt-3 flex w-full items-center justify-between rounded-lg px-1 py-1 text-left text-xs transition-colors hover:bg-white/[0.04] cursor-pointer"
                  >
                    <span className="text-[#6E737D]">Top</span>
                    <span className="truncate font-medium text-[#D0D6E0] hover:text-white">
                      {top.display_name}
                    </span>
                  </button>
                )}
              </SpotlightCard>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
