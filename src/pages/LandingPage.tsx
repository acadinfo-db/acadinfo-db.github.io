import { motion } from 'framer-motion'
import { ArrowRight, Database, Search, Shield, Sparkles } from 'lucide-react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { activityScore, formatRelativeTime } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SpotlightCard } from '@/components/ui/spotlight-card'

export function LandingPage() {
  const { meta, students, setView, setCmdOpen, setSelectedStudent } =
    useWorkspace()

  const topStudent = [...students].sort(
    (a, b) => activityScore(b) - activityScore(a),
  )[0]

  const totalTracked = meta?.total_students ?? students.length
  const activeCount =
    meta?.active_students ??
    students.filter((s) => (s.status || 'active') === 'active').length
  const archivedCount = totalTracked - activeCount

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#08090A] text-[#F7F8F8]">
      {/* Subtle architectural hairline grid */}
      <div className="bg-hairline-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />

      {/* Top Navigation */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#5E6AD2]/40 bg-[#5E6AD2]/15">
            <span className="h-2 w-2 rounded-full bg-[#5E6AD2]" />
          </span>
          <span className="font-mono text-xs font-semibold tracking-wider text-[#F7F8F8]">
            acad_INFO
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCmdOpen(true)}
            className="hidden sm:inline-flex font-mono text-[11px]"
          >
            <Search className="h-3.5 w-3.5" />
            Search
            <kbd className="ml-1 rounded border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 text-[10px]">
              ⌘K
            </kbd>
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => setView('overview')}
          >
            Open Workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-14 sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-6"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="positive">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              AUTO-SYNCING · 6H PIPELINE
            </Badge>
            {meta?.last_updated && (
              <Badge variant="muted">
                UPDATED {formatRelativeTime(meta.last_updated).toUpperCase()}
              </Badge>
            )}
          </div>

          <h1 className="text-4xl font-semibold tracking-[-0.035em] text-[#F7F8F8] sm:text-6xl sm:leading-[1.06]">
            Precision student &amp; faculty intelligence,{' '}
            <span className="text-[#8A8F98]">indexed in real time.</span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[#8A8F98] sm:text-base">
            Automated profile extraction, soft-delete archive retention, and
            cross-school analytics across{' '}
            <span className="font-mono text-[#D0D6E0]">
              {totalTracked.toLocaleString()}
            </span>{' '}
            tracked records and{' '}
            <span className="font-mono text-[#D0D6E0]">
              {meta?.schools?.length ?? 2}
            </span>{' '}
            schools.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="default"
              size="lg"
              onClick={() => setView('overview')}
              className="rounded-xl px-5"
            >
              Open Workspace
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => setView('students')}
              className="rounded-xl px-5"
            >
              Browse {totalTracked.toLocaleString()} Students
            </Button>
          </div>
        </motion.div>

        {/* Bento Preview Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 grid gap-4 md:grid-cols-3"
        >
          <SpotlightCard
            className="cursor-pointer p-5"
            onClick={() => setView('students')}
          >
            <div className="flex items-center justify-between text-xs text-[#8A8F98]">
              <span className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5 text-[#818CF8]" />
                Lifecycle Retention
              </span>
              <span className="font-mono text-[10px] text-[#6E737D]">01</span>
            </div>
            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#F7F8F8]">
                {totalTracked.toLocaleString()}
              </span>
              <span className="font-mono text-xs text-emerald-400">
                {activeCount.toLocaleString()} active
              </span>
              <span className="font-mono text-xs text-amber-400">
                {archivedCount.toLocaleString()} archived
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#8A8F98]">
              Zero data loss across API timeouts or password resets. Every
              historical account remains searchable.
            </p>
          </SpotlightCard>

          <SpotlightCard
            className="cursor-pointer p-5"
            onClick={() => {
              if (topStudent) {
                setView('students')
                setSelectedStudent(topStudent)
              } else {
                setView('overview')
              }
            }}
          >
            <div className="flex items-center justify-between text-xs text-[#8A8F98]">
              <span className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Top Ranked Profile
              </span>
              <span className="font-mono text-[10px] text-[#6E737D]">02</span>
            </div>
            {topStudent ? (
              <>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <span className="truncate text-lg font-semibold text-[#F7F8F8]">
                    {topStudent.display_name}
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#818CF8]">
                    {activityScore(topStudent).toLocaleString()}
                  </span>
                </div>
                <p className="mt-2 font-mono text-xs text-[#8A8F98]">
                  {topStudent.section_name} · {topStudent.gems.toLocaleString()}{' '}
                  gems · {topStudent.coins.toLocaleString()} coins
                </p>
              </>
            ) : (
              <div className="mt-4 h-12 animate-pulse rounded-lg bg-white/[0.04]" />
            )}
          </SpotlightCard>

          <SpotlightCard
            className="cursor-pointer p-5"
            onClick={() => setView('teachers')}
          >
            <div className="flex items-center justify-between text-xs text-[#8A8F98]">
              <span className="flex items-center gap-2">
                <Shield className="h-3.5 w-3.5 text-emerald-400" />
                Faculty &amp; PIN Gate
              </span>
              <span className="font-mono text-[10px] text-[#6E737D]">03</span>
            </div>
            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#F7F8F8]">
                {meta?.total_teachers_found ?? 5}
              </span>
              <span className="text-xs text-[#8A8F98]">
                faculty accounts · {meta?.total_sections ?? 0} sections
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#8A8F98]">
              Credentials, CSV exports, and protected student contact info are
              gated behind session PIN auth.
            </p>
          </SpotlightCard>
        </motion.div>

        {/* Minimal Footer */}
        <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-white/[0.07] pt-6 text-xs text-[#6E737D] sm:flex-row sm:items-center">
          <span>
            © 2026 Anirudh Gupta · Security research demonstration using
            publicly accessible endpoints.
          </span>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <a
              href="https://github.com/acadinfo-db"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D0D6E0]"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => setView('overview')}
              className="cursor-pointer hover:text-[#D0D6E0]"
            >
              Workspace
            </button>
          </div>
        </footer>
      </main>
    </div>
  )
}
