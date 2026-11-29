import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  GraduationCap,
  KeyRound,
  Layers,
  LayoutDashboard,
  LockOpen,
  Menu,
  Search,
  Users,
  X,
} from 'lucide-react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { cn, formatRelativeTime } from '@/lib/utils'
import type { AppView, SchoolCode } from '@/types/acad'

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
    isAuthed,
    requestPin,
  } = useWorkspace()

  const [mobileNavOpen, setMobileNavOpen] = useState(false)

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
    <div className="flex h-full flex-col justify-between p-3.5">
      <div className="space-y-4">
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setView('landing')
              setMobileNavOpen(false)
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#5E6AD2]/40 bg-[#5E6AD2]/15">
              <span className="h-2 w-2 rounded-full bg-[#5E6AD2]" />
            </span>
            <span className="font-mono text-xs font-semibold tracking-wider text-[#F7F8F8] group-hover:text-white">
              acad_INFO
            </span>
          </button>
          <span className="rounded border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-[#8A8F98]">
            v5.0
          </span>
        </div>

        {/* School Switcher */}
        <div className="relative grid grid-cols-2 rounded-xl border border-white/[0.07] bg-[#08090A] p-1">
          {SCHOOLS.map((s) => {
            const active = school === s.code
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => setSchool(s.code)}
                className={cn(
                  'relative z-10 rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  active ? 'text-[#F7F8F8]' : 'text-[#8A8F98] hover:text-[#D0D6E0]',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="school-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-lg border border-white/[0.08] bg-[#18191D]"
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
          className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-[#0F1011] px-3 py-2 text-xs text-[#8A8F98] transition-colors hover:border-white/[0.14] hover:text-[#D0D6E0] cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Quick search…
          </span>
          <kbd className="rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px]">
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
                  'relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-white/[0.07] text-[#F7F8F8]'
                    : 'text-[#8A8F98] hover:bg-white/[0.03] hover:text-[#D0D6E0]',
                )}
              >
                <span className={active ? 'text-[#818CF8]' : 'text-[#6E737D]'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
                <span className="ml-auto font-mono text-[11px] tabular-nums text-[#6E737D]">
                  {item.count.toLocaleString()}
                </span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Footer Status */}
      <div className="space-y-2 border-t border-white/[0.07] pt-3">
        <button
          type="button"
          onClick={() => requestPin()}
          className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-[#0F1011] px-3 py-2 text-xs transition-colors hover:border-white/[0.13] cursor-pointer"
        >
          <span className="flex items-center gap-2 text-[#8A8F98]">
            {isAuthed ? (
              <LockOpen className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <KeyRound className="h-3.5 w-3.5 text-[#8A8F98]" />
            )}
            <span>{isAuthed ? 'PIN Unlocked' : 'PIN Locked'}</span>
          </span>
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isAuthed ? 'bg-emerald-400' : 'bg-[#4E525B]'
            }`}
          />
        </button>

        {meta?.last_updated && (
          <div className="flex items-center justify-between px-2 font-mono text-[10px] text-[#6E737D]">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
              SYNCED
            </span>
            <span>{formatRelativeTime(meta.last_updated)}</span>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#08090A] text-[#F7F8F8]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] border-r border-white/[0.07] bg-[#0B0C0E] md:block">
        {sidebarContent}
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.07] bg-[#0B0C0E]/90 px-4 py-3 backdrop-blur-xl md:hidden">
        <button
          type="button"
          onClick={() => setView('landing')}
          className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-[#F7F8F8]"
        >
          <span className="h-2 w-2 rounded-full bg-[#5E6AD2]" />
          acad_INFO
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="rounded-lg border border-white/[0.08] bg-[#141517] p-2 text-[#8A8F98]"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="rounded-lg border border-white/[0.08] bg-[#141517] p-2 text-[#D0D6E0]"
            aria-label="Toggle menu"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 top-[53px] z-40 bg-[#0B0C0E] md:hidden">
          {sidebarContent}
        </div>
      )}

      {/* Main Content */}
      <main className="md:pl-[236px]">
        <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
