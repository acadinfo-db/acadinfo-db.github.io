import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  GraduationCap,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react'
import React, { useMemo, useState } from 'react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { activityScore, formatRelativeTime, formatShortDate } from '@/lib/utils'
import type { SchoolCode } from '@/types/acad'
import { BrandLogo } from '@/components/BrandLogo'
import { Button } from '@/components/ui/button'

export function LandingPage() {
  const {
    meta,
    students,
    teachers,
    setView,
    setSchool,
    setCmdOpen,
    setSelectedStudent,
  } = useWorkspace()

  const [previewSchool, setPreviewSchool] = useState<SchoolCode>('dpshar')

  // Interactive cursor parallax for the Kinetic Orbital Emblem
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springX = useSpring(mouseX, { stiffness: 140, damping: 22 })
  const springY = useSpring(mouseY, { stiffness: 140, damping: 22 })
  const needleRotate = useTransform(springX, [-180, 180], [-14, 14])
  const needleTiltY = useTransform(springY, [-180, 180], [-10, 10])

  function handleEmblemMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set(e.clientX - (rect.left + rect.width / 2))
    mouseY.set(e.clientY - (rect.top + rect.height / 2))
  }

  function handleEmblemLeave() {
    mouseX.set(0)
    mouseY.set(0)
  }

  const topThree = useMemo(
    () =>
      [...students]
        .sort((a, b) => activityScore(b) - activityScore(a))
        .slice(0, 3),
    [students],
  )

  const totalTracked = meta?.total_students ?? students.length
  const activeCount =
    meta?.active_students ??
    students.filter((s) => (s.status || 'active') === 'active').length
  const archivedCount = Math.max(0, totalTracked - activeCount)
  const activePct = totalTracked > 0 ? Math.round((activeCount / totalTracked) * 100) : 0

  const previewStudents = useMemo(
    () => students.filter((s) => s.school === previewSchool),
    [students, previewSchool],
  )
  const previewActive = useMemo(
    () =>
      previewStudents.filter((s) => (s.status || 'active') === 'active').length,
    [previewStudents],
  )
  const previewStats = meta?.school_stats?.[previewSchool]

  const tickerItems = useMemo(() => {
    const items: string[] = [
      `${totalTracked.toLocaleString()} indexed student profiles`,
      `${activeCount.toLocaleString()} active · ${archivedCount.toLocaleString()} archived`,
      `${meta?.total_sections ?? 0} academic sections`,
      `${teachers.length} faculty accounts`,
      'DPS Harni · Cygnus World School',
      'Automated 6-hour sync cycle',
    ]
    return [...items, ...items]
  }, [totalTracked, activeCount, archivedCount, meta?.total_sections, teachers.length])

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#050507] text-[#EDEDF0]">
      {/* Subtle architectural concentric arc watermark (derived from icon.svg) */}
      <svg
        viewBox="0 0 1200 800"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-[720px] w-[1080px] opacity-60"
      >
        <circle cx="920" cy="240" r="320" stroke="#6366F1" strokeOpacity="0.07" strokeWidth="1" />
        <circle cx="920" cy="240" r="480" stroke="#EDEDF0" strokeOpacity="0.035" strokeWidth="1" />
        <circle cx="920" cy="240" r="640" stroke="#6366F1" strokeOpacity="0.04" strokeWidth="1" strokeDasharray="3 9" />
      </svg>
      {/* Editorial Top Masthead */}
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <BrandLogo size="md" />

        <div className="flex items-center gap-2.5">
          {meta?.last_updated && (
            <span
              title="Automated 6-hour updates are temporarily paused due to upstream Cloudflare restrictions on GitHub Actions."
              className="hidden items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/[0.06] px-3 py-1 text-[11px] text-[#C8C8D2] md:inline-flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              Auto-sync paused · {formatRelativeTime(meta.last_updated)}
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCmdOpen(true)}
            className="hidden sm:inline-flex text-[#8B8B96]"
          >
            <Search className="h-3.5 w-3.5" />
            Search
            <kbd className="ml-1 rounded border border-[#EDEDF0]/10 bg-[#EDEDF0]/[0.04] px-1.5 py-0.5 text-[10px]">
              ⌘K
            </kbd>
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => setView('overview')}
          >
            Enter Archive
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>

      {/* Hero: Asymmetric 12-Col Editorial + Kinetic Orbital Observatory */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-16 pt-8 sm:pb-24 sm:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Editorial Statement */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-7 lg:col-span-7"
          >
            <h1 className="text-[clamp(2.6rem,5.4vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-[#EDEDF0]">
              Every student record,
              <br />
              preserved in{' '}
              <span className="font-serif-display font-normal italic text-[#A5B4FC]">
                real time.
              </span>
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-[#8B8B96] sm:text-[16px]">
              An automated academic observatory tracking{' '}
              <span className="font-medium text-[#EDEDF0] tabular-nums">
                {totalTracked.toLocaleString()}
              </span>{' '}
              student profiles, section distributions, and historical activity
              across{' '}
              <span className="font-medium text-[#EDEDF0]">DPS Harni</span> and{' '}
              <span className="font-medium text-[#EDEDF0]">
                Cygnus World School
              </span>
              .
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                variant="default"
                size="lg"
                onClick={() => setView('overview')}
                className="group"
              >
                Explore the Archive
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setView('students')}
              >
                Browse {totalTracked.toLocaleString()} Profiles
              </Button>
            </div>

            <div className="inline-flex items-start gap-2.5 rounded-2xl border border-amber-500/20 bg-amber-500/[0.05] px-4 py-2.5 text-xs text-[#C8C8D2]">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
              <span>
                <span className="font-medium text-amber-300">Auto-sync paused</span>{' '}
                — automated updates are temporarily paused due to Cloudflare limits on GitHub Actions.
                {meta?.last_updated && (
                  <> Latest snapshot: <span className="font-medium text-[#EDEDF0]">{formatShortDate(meta.last_updated)}</span>.</>
                )}
              </span>
            </div>
          </motion.div>

          {/* Right Kinetic Orbital Observatory (built from icon.svg DNA) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            onMouseMove={handleEmblemMove}
            onMouseLeave={handleEmblemLeave}
            className="relative flex items-center justify-center lg:col-span-5"
          >
            <div className="relative flex h-[320px] w-[320px] items-center justify-center sm:h-[370px] sm:w-[370px]">
              {/* Outer Orbital Ring */}
              <motion.svg
                viewBox="0 0 400 400"
                className="absolute inset-0 h-full w-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
              >
                <circle
                  cx="200"
                  cy="200"
                  r="176"
                  fill="none"
                  stroke="#6366F1"
                  strokeWidth="1"
                  strokeOpacity="0.35"
                  strokeDasharray="4 8"
                />
                <circle cx="200" cy="24" r="3.5" fill="#6366F1" />
                <circle cx="376" cy="200" r="2.5" fill="#EDEDF0" fillOpacity="0.6" />
              </motion.svg>

              {/* Inner Orbital Ring */}
              <motion.svg
                viewBox="0 0 400 400"
                className="absolute inset-0 h-full w-full"
                animate={{ rotate: -360 }}
                transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
              >
                <circle
                  cx="200"
                  cy="200"
                  r="124"
                  fill="none"
                  stroke="#6366F1"
                  strokeWidth="1.25"
                  strokeOpacity="0.55"
                />
                <circle cx="76" cy="200" r="3" fill="#A5B4FC" />
              </motion.svg>

              {/* Subtle Architectural Axis Lines */}
              <div className="pointer-events-none absolute inset-10 rounded-full border border-[#EDEDF0]/[0.05]" />

              {/* Center Interactive Compass Delta from icon.svg */}
              <motion.div
                style={{ rotate: needleRotate, y: needleTiltY }}
                className="relative z-10 flex h-28 w-28 items-center justify-center rounded-full border border-[#EDEDF0]/10 bg-[#0B0B0F]/90 shadow-2xl"
              >
                <svg
                  viewBox="0 0 1024 1024"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-20 w-20"
                >
                  <path
                    d="M655.36 655.36L360.448 524.288L446.464 495.616L342.016 391.168L366.592 366.592L655.36 655.36Z"
                    fill="#EDEDF0"
                  />
                  <path
                    d="M655.36 655.36L524.288 360.448L495.616 446.464L391.168 342.016L342.016 391.168L446.464 495.616L360.448 524.288L655.36 655.36Z"
                    stroke="#EDEDF0"
                    strokeWidth="10"
                  />
                </svg>
              </motion.div>

              {/* Floating Telemetry Anchors */}
              <button
                type="button"
                onClick={() => {
                  setSchool('dpshar')
                  setView('overview')
                }}
                className="absolute -left-2 top-10 rounded-full border border-[#EDEDF0]/10 bg-[#0B0B0F]/95 px-3 py-1.5 text-[11px] font-medium text-[#EDEDF0] backdrop-blur-md transition-colors hover:border-[#6366F1]/50 cursor-pointer"
              >
                DPS Harni ·{' '}
                <span className="text-[#8B8B96] tabular-nums">
                  {meta?.school_stats?.dpshar?.total_students ?? 1309}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSchool('cygnus')
                  setView('overview')
                }}
                className="absolute -right-2 bottom-10 rounded-full border border-[#EDEDF0]/10 bg-[#0B0B0F]/95 px-3 py-1.5 text-[11px] font-medium text-[#EDEDF0] backdrop-blur-md transition-colors hover:border-[#6366F1]/50 cursor-pointer"
              >
                Cygnus ·{' '}
                <span className="text-[#8B8B96] tabular-nums">
                  {meta?.school_stats?.cygnus?.total_students ?? 386}
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Architectural Ticker Strip */}
      <div className="relative z-10 overflow-hidden border-y border-[#EDEDF0]/[0.07] bg-[#08080C] py-3.5">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs text-[#8B8B96]">
          {tickerItems.map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-10">
              <span>{item}</span>
              <span className="h-1 w-1 rounded-full bg-[#6366F1]/60" />
            </span>
          ))}
        </div>
      </div>

      {/* Editorial Broken-Grid Feature Showcase */}
      <main className="relative z-10 mx-auto max-w-6xl space-y-6 px-6 py-16 sm:py-20">
        {/* Spread 1: Live Top-3 Podium (7 cols) + Retention Ledger (5 cols) */}
        <div className="grid gap-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            className="rounded-3xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-6 sm:p-8 lg:col-span-7"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-[#EDEDF0]">
                  Leading Profiles
                </h2>
                <p className="mt-0.5 text-xs text-[#8B8B96]">
                  Highest combined score across all tracked schools
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView('overview')}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-[#A5B4FC] hover:text-white cursor-pointer"
              >
                Full leaderboard
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-6 divide-y divide-[#EDEDF0]/[0.06]">
              {topThree.length > 0 ? (
                topThree.map((s, idx) => (
                  <button
                    key={s.username}
                    type="button"
                    onClick={() => {
                      if (s.school === 'dpshar' || s.school === 'cygnus') {
                        setSchool(s.school)
                      }
                      setView('students')
                      setSelectedStudent(s)
                    }}
                    className="group flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-[#EDEDF0]/[0.02] cursor-pointer"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-serif-display text-2xl italic text-[#55555F] group-hover:text-[#A5B4FC]">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[#EDEDF0] group-hover:text-white">
                          {s.display_name}
                        </div>
                        <div className="text-xs text-[#8B8B96]">
                          {s.school === 'dpshar' ? 'DPS Harni' : 'Cygnus'} ·{' '}
                          {s.section_name}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-semibold tabular-nums text-[#EDEDF0]">
                        {activityScore(s).toLocaleString()}
                      </div>
                      <div className="text-[11px] tabular-nums text-[#8B8B96]">
                        {s.gems.toLocaleString()} gems
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="py-10 text-center text-xs text-[#55555F]">
                  Loading leaderboard…
                </div>
              )}
            </div>
          </motion.div>

          {/* Retention Ledger */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="flex flex-col justify-between rounded-3xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <div className="text-xs font-medium text-[#8B8B96]">
                Soft-Delete Archive Retention
              </div>
              <div className="mt-4 font-serif-display text-6xl tracking-tight text-[#EDEDF0] tabular-nums">
                {totalTracked.toLocaleString()}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#8B8B96]">
                Records remain searchable even after password resets or API
                removals, preserving historical timestamps and activity scores.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDEDF0]/[0.06]">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${activePct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-[#6366F1]"
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-[#EDEDF0] tabular-nums">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6366F1]" />
                  {activeCount.toLocaleString()} active ({activePct}%)
                </span>
                <span className="text-[#8B8B96] tabular-nums">
                  {archivedCount.toLocaleString()} archived
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Spread 2: Interactive School Preview (5 cols) + Faculty & Sections (7 cols) */}
        <div className="grid gap-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            className="flex flex-col justify-between rounded-3xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-6 sm:p-8 lg:col-span-5"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#8B8B96]">
                  Live School Switcher
                </span>
                <Sparkles className="h-3.5 w-3.5 text-[#6366F1]" />
              </div>

              <div className="relative grid grid-cols-2 rounded-full border border-[#EDEDF0]/[0.08] bg-[#050507] p-1">
                {(['dpshar', 'cygnus'] as SchoolCode[]).map((code) => {
                  const active = previewSchool === code
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setPreviewSchool(code)}
                      className={`relative z-10 rounded-full py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active ? 'text-[#EDEDF0]' : 'text-[#8B8B96] hover:text-[#EDEDF0]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="landing-school-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 -z-10 rounded-full border border-[#EDEDF0]/10 bg-[#14141B]"
                        />
                      )}
                      {code === 'dpshar' ? 'DPS Harni' : 'Cygnus'}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4 border-t border-[#EDEDF0]/[0.07] pt-6">
              <div>
                <div className="text-[11px] text-[#8B8B96]">Tracked</div>
                <div className="mt-1 text-2xl font-semibold tabular-nums text-[#EDEDF0]">
                  {previewStudents.length.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#8B8B96]">Active</div>
                <div className="mt-1 text-2xl font-semibold tabular-nums text-emerald-400">
                  {previewActive.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#8B8B96]">Sections</div>
                <div className="mt-1 text-lg font-semibold tabular-nums text-[#EDEDF0]">
                  {Object.keys(previewStats?.section_counts || {}).length}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#8B8B96]">Total Gems</div>
                <div className="mt-1 text-lg font-semibold tabular-nums text-[#A5B4FC]">
                  {(previewStats?.gems_total || 0).toLocaleString()}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSchool(previewSchool)
                setView('overview')
              }}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#EDEDF0] hover:text-[#A5B4FC] cursor-pointer"
            >
              Open {previewSchool === 'dpshar' ? 'DPS Harni' : 'Cygnus'} workspace
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>

          {/* Faculty & Section Quick Jump */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="grid gap-4 sm:grid-cols-2 lg:col-span-7"
          >
            <button
              type="button"
              onClick={() => setView('classes')}
              className="group flex flex-col justify-between rounded-3xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-6 text-left transition-colors hover:border-[#EDEDF0]/[0.18] cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EDEDF0]/10 bg-[#121218] text-[#A5B4FC]">
                  <Layers className="h-4 w-4" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#55555F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EDEDF0]" />
              </div>
              <div className="mt-10">
                <div className="font-serif-display text-4xl text-[#EDEDF0] tabular-nums">
                  {meta?.total_sections ?? 0}
                </div>
                <div className="mt-1 text-sm font-medium text-[#EDEDF0]">
                  Classes &amp; Sections
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#8B8B96]">
                  Section-level gem averages, coin totals, and top performers.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setView('teachers')}
              className="group flex flex-col justify-between rounded-3xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-6 text-left transition-colors hover:border-[#EDEDF0]/[0.18] cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EDEDF0]/10 bg-[#121218] text-emerald-400">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#55555F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EDEDF0]" />
              </div>
              <div className="mt-10">
                <div className="font-serif-display text-4xl text-[#EDEDF0] tabular-nums">
                  {meta?.total_teachers_found ?? teachers.length}
                </div>
                <div className="mt-1 text-sm font-medium text-[#EDEDF0]">
                  Faculty Directory
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#8B8B96]">
                  Discovered teacher accounts, credentials, and class allocations.
                </p>
              </div>
            </button>
          </motion.div>
        </div>

        {/* Editorial Footer */}
        <footer className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#EDEDF0]/[0.07] pt-8 text-xs text-[#55555F] sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" showWordmark={false} />
            <span>
              © 2026 Anirudh Gupta · Security research archive using publicly accessible endpoints.
            </span>
          </div>
          <div className="flex items-center gap-5 text-xs">
            <a
              href="https://github.com/acadinfo-db"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#8B8B96] transition-colors hover:text-[#EDEDF0]"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => setView('overview')}
              className="cursor-pointer text-[#8B8B96] transition-colors hover:text-[#EDEDF0]"
            >
              Workspace
            </button>
          </div>
        </footer>
      </main>
    </div>
  )
}
