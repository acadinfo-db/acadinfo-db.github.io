import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  GraduationCap,
  Layers,
  LayoutDashboard,
  Menu,
  Search,
  Users,
  X,
} from 'lucide-react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { cn, formatRelativeTime, formatShortDate } from '@/lib/utils'
import type { AppView, SchoolCode } from '@/types/acad'
import { BrandLogo } from './BrandLogo'

const SCHOOLS: Array<{ code: SchoolCode; label: string }> = [
  { code: 'dpshar', label: 'DPS Harni' },
  { code: 'cygnus', label: 'Cygnus' },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    view,
    setView,
    school,
    setSchool,
    schoolStudents,
    schoolTeachers,
    schoolStats,
    meta,
    setCmdOpen,
  } = useWorkspace()

  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [noticeDismissed, setNoticeDismissed] = useState(
    () => sessionStorage.getItem('acad-sync-notice-dismissed') === '1',
  )

  const navItems: Array<{
    id: AppView
    label: string
    icon: React.ReactNode
    count: number
  }> = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="h-4 w-4" />,
      count: schoolStudents.length,
    },
    {
      id: 'students',
      label: 'Students',
      icon: <Users className="h-4 w-4" />,
      count: schoolStudents.length,
    },
    {
      id: 'classes',
      label: 'Classes',
      icon: <Layers className="h-4 w-4" />,
      count: Object.keys(schoolStats?.section_counts || {}).length,
    },
    {
      id: 'teachers',
      label: 'Teachers',
      icon: <GraduationCap className="h-4 w-4" />,
      count: schoolTeachers.length,
    },
  ]

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-5">
        {/* Brand (desktop sidebar only — mobile header already shows it) */}
        <div className="hidden items-center justify-between px-1.5 pt-1 md:flex">
          <button
            type="button"
            onClick={() => {
              setView('landing')
              setMobileNavOpen(false)
            }}
            className="text-left cursor-pointer transition-opacity hover:opacity-85"
          >
            <BrandLogo size="sm" />
          </button>
        </div>

        {/* School Switcher */}
        <div className="relative grid grid-cols-2 rounded-full border border-[#EDEDF0]/[0.08] bg-[#050507] p-1">
          {SCHOOLS.map((s) => {
            const active = school === s.code
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => setSchool(s.code)}
                className={cn(
                  'relative z-10 rounded-full py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  active ? 'text-[#EDEDF0]' : 'text-[#8B8B96] hover:text-[#C8C8D2]',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="school-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-full border border-[#EDEDF0]/10 bg-[#14141B]"
                  />
                )}
                {s.label}
              </button>
            )
          })}
        </div>

        {/* Cmd+K Search Trigger */}
        <button
          type="button"
          onClick={() => {
            setCmdOpen(true)
            setMobileNavOpen(false)
          }}
          className="flex w-full items-center justify-between rounded-xl border border-[#EDEDF0]/[0.07] bg-[#0B0B0F] px-3 py-2 text-xs text-[#8B8B96] transition-colors hover:border-[#EDEDF0]/[0.15] hover:text-[#EDEDF0] cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Quick search…
          </span>
          <kbd className="rounded-md border border-[#EDEDF0]/[0.08] bg-[#EDEDF0]/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-[#8B8B96]">
            ⌘K
          </kbd>
        </button>

        {/* Nav */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const active = view === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setView(item.id)
                  setMobileNavOpen(false)
                }}
                className={cn(
                  'relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'text-[#EDEDF0]'
                    : 'text-[#8B8B96] hover:bg-[#EDEDF0]/[0.03] hover:text-[#EDEDF0]',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-xl border border-[#EDEDF0]/[0.08] bg-[#121218]"
                  />
                )}
                <span className={active ? 'text-[#6366F1]' : 'text-[#55555F]'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
                <span className="ml-auto text-[11px] tabular-nums text-[#55555F]">
                  {item.count.toLocaleString()}
                </span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Footer — sync status */}
      {meta?.last_updated && (
        <div className="border-t border-[#EDEDF0]/[0.07] pt-3">
          <div className="flex items-center justify-between px-2 text-[11px] text-[#8B8B96]">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              Auto-sync paused
            </span>
            <span className="tabular-nums text-[#55555F]">
              {formatRelativeTime(meta.last_updated)}
            </span>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-[#050507] text-[#EDEDF0]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] border-r border-[#EDEDF0]/[0.07] bg-[#08080C] md:block">
        {sidebarContent}
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#EDEDF0]/[0.07] bg-[#050507]/90 px-4 py-3 backdrop-blur-xl md:hidden">
        <button
          type="button"
          onClick={() => setView('landing')}
          className="cursor-pointer"
        >
          <BrandLogo size="sm" />
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="rounded-full border border-[#EDEDF0]/[0.08] bg-[#111116] p-2 text-[#8B8B96]"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="rounded-full border border-[#EDEDF0]/[0.08] bg-[#111116] p-2 text-[#EDEDF0]"
            aria-label="Toggle menu"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 top-[53px] z-40 bg-[#08080C] md:hidden">
          {sidebarContent}
        </div>
      )}

      {/* Main Content */}
      <main className="md:pl-[240px]">
        <div className="mx-auto max-w-[1220px] px-4 py-6 sm:px-9 sm:py-9">
          {!noticeDismissed && (
            <div className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-xs text-[#C8C8D2]">
              <div className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                <p className="leading-relaxed">
                  <span className="font-medium text-amber-300">Auto-sync paused:</span>{' '}
                  Automated 6-hour updates are temporarily paused due to upstream Cloudflare restrictions on GitHub Actions runners.
                  {meta?.last_updated && (
                    <> Showing the latest snapshot from <span className="font-medium text-[#EDEDF0]">{formatShortDate(meta.last_updated)}</span>.</>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sessionStorage.setItem('acad-sync-notice-dismissed', '1')
                  setNoticeDismissed(true)
                }}
                className="shrink-0 rounded-md p-1 text-[#8B8B96] transition-colors hover:bg-[#EDEDF0]/[0.08] hover:text-[#EDEDF0] cursor-pointer"
                aria-label="Dismiss notice"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  )
}
