import { motion } from 'framer-motion'
import { ArrowUpRight, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { activityScore } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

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
      transition={{ duration: 0.28 }}
      className="space-y-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#EDEDF0]/[0.07] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#8B8B96]">Structure</p>
          <h1 className="mt-1 font-serif-display text-3xl tracking-tight text-[#EDEDF0] sm:text-4xl">
            Classes &amp; Sections
          </h1>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#55555F]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter section (e.g. 10-A)…"
            className="h-8 w-full rounded-lg border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] pl-8 pr-3 text-xs text-[#EDEDF0] placeholder:text-[#55555F] focus:border-[#6366F1]/60 focus:outline-none focus:ring-2 focus:ring-[#6366F1]/25"
          />
        </div>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] py-16 text-center text-xs text-[#55555F]">
          No sections found.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map(([sec, list]) => {
            const active = list.filter(
              (s) => (s.status || 'active') === 'active',
            ).length
            const activePct = Math.round((active / list.length) * 100)
            const avgGems = Math.round(
              list.reduce((sum, s) => sum + (s.gems || 0), 0) / list.length,
            )
            const totalCoins = list.reduce((sum, s) => sum + (s.coins || 0), 0)
            const top = [...list].sort(
              (a, b) => activityScore(b) - activityScore(a),
            )[0]

            return (
              <div
                key={sec}
                className="flex flex-col justify-between rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-5 transition-colors hover:border-[#EDEDF0]/[0.16]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        const [cls, letPart] = sec.split('-')
                        navigateToStudents(
                          letPart ? { classNum: cls, section: letPart } : { section: sec },
                        )
                      }}
                      className="group flex items-center gap-1.5 font-serif-display text-2xl text-[#EDEDF0] hover:text-[#A5B4FC] cursor-pointer"
                    >
                      <span>{sec}</span>
                      <ArrowUpRight className="h-4 w-4 text-[#55555F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A5B4FC]" />
                    </button>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="default">{list.length} total</Badge>
                      {active > 0 && (
                        <Badge variant="positive">{active} active</Badge>
                      )}
                    </div>
                  </div>

                  {/* Active ratio hairline */}
                  <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#EDEDF0]/[0.06]">
                    <div
                      className="h-full rounded-full bg-emerald-400/80"
                      style={{ width: `${activePct}%` }}
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-[#EDEDF0]/[0.06] bg-[#07070A] p-3">
                    <div>
                      <div className="text-[11px] text-[#8B8B96]">Avg Gems</div>
                      <div className="mt-0.5 text-sm font-semibold tabular-nums text-[#A5B4FC]">
                        {avgGems.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#8B8B96]">Total Coins</div>
                      <div className="mt-0.5 text-sm font-semibold tabular-nums text-amber-400">
                        {totalCoins.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                {top && (
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(top)}
                    className="mt-4 flex w-full items-center justify-between border-t border-[#EDEDF0]/[0.06] pt-3 text-left text-xs transition-colors hover:text-white cursor-pointer"
                  >
                    <span className="text-[#55555F]">Top performer</span>
                    <span className="truncate font-medium text-[#C8C8D2]">
                      {top.display_name}
                    </span>
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
