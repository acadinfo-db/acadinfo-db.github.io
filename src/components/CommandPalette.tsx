import { Command } from 'cmdk'
import * as Dialog from '@radix-ui/react-dialog'
import {
  ArrowRight,
  Building2,
  Download,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  Layers,
  Search,
  Users,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { exportStudentsCSV, getStatusMeta } from '@/lib/utils'
import { Badge } from './ui/badge'

export function CommandPalette() {
  const {
    cmdOpen,
    setCmdOpen,
    students,
    school,
    setSchool,
    setView,
    setSelectedStudent,
    requestPin,
    schoolStudents,
  } = useWorkspace()

  const [query, setQuery] = useState('')

  const matchedStudents = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return students.slice(0, 6)
    return students
      .filter(
        (s) =>
          s.display_name.toLowerCase().includes(q) ||
          s.username.toLowerCase().includes(q) ||
          (s.section_name && s.section_name.toLowerCase().includes(q)),
      )
      .slice(0, 10)
  }, [students, query])

  function closeAndRun(fn: () => void) {
    setCmdOpen(false)
    setQuery('')
    fn()
  }

  return (
    <Dialog.Root open={cmdOpen} onOpenChange={setCmdOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-[18%] z-50 w-[94vw] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111214]/95 backdrop-blur-xl shadow-2xl shadow-black/80 focus:outline-none">
          <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
          <Command shouldFilter={false} className="flex flex-col">
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-4 py-3">
              <Search className="h-4 w-4 text-[#8A8F98]" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Search students, usernames, sections, or jump to a view…"
                className="w-full bg-transparent text-sm text-[#F7F8F8] placeholder:text-[#6E737D] focus:outline-none"
              />
              <kbd className="rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-[#8A8F98]">
                ESC
              </kbd>
            </div>

            <Command.List className="max-h-[360px] overflow-y-auto p-2">
              <Command.Group
                heading="Navigation"
                className="px-2 py-1.5 text-[10px] font-medium uppercase tracking-wider text-[#6E737D]"
              >
                <CmdItem
                  icon={<LayoutDashboard className="h-3.5 w-3.5" />}
                  label="Overview Dashboard"
                  onSelect={() => closeAndRun(() => setView('overview'))}
                />
                <CmdItem
                  icon={<Users className="h-3.5 w-3.5" />}
                  label="Students Directory"
                  onSelect={() => closeAndRun(() => setView('students'))}
                />
                <CmdItem
                  icon={<Layers className="h-3.5 w-3.5" />}
                  label="Classes & Sections"
                  onSelect={() => closeAndRun(() => setView('classes'))}
                />
                <CmdItem
                  icon={<GraduationCap className="h-3.5 w-3.5" />}
                  label="Faculty & Teachers"
                  onSelect={() => closeAndRun(() => setView('teachers'))}
                />
              </Command.Group>

              <Command.Group
                heading="Workspace Actions"
                className="px-2 py-1.5 text-[10px] font-medium uppercase tracking-wider text-[#6E737D]"
              >
                <CmdItem
                  icon={<Building2 className="h-3.5 w-3.5" />}
                  label={`Switch to ${school === 'dpshar' ? 'Cygnus World School' : 'DPS Harni'}`}
                  onSelect={() =>
                    closeAndRun(() =>
                      setSchool(school === 'dpshar' ? 'cygnus' : 'dpshar'),
                    )
                  }
                />
                <CmdItem
                  icon={<KeyRound className="h-3.5 w-3.5" />}
                  label="Unlock Restricted PIN"
                  onSelect={() => closeAndRun(() => requestPin())}
                />
                <CmdItem
                  icon={<Download className="h-3.5 w-3.5" />}
                  label={`Export ${school.toUpperCase()} Students CSV`}
                  onSelect={() =>
                    closeAndRun(() =>
                      requestPin(() =>
                        exportStudentsCSV(
                          schoolStudents,
                          `acad_INFO-${school}.csv`,
                        ),
                      ),
                    )
                  }
                />
              </Command.Group>

              {matchedStudents.length > 0 && (
                <Command.Group
                  heading={query ? 'Matching Students' : 'Quick Student Lookup'}
                  className="px-2 py-1.5 text-[10px] font-medium uppercase tracking-wider text-[#6E737D]"
                >
                  {matchedStudents.map((s) => {
                    const st = getStatusMeta(s.status)
                    return (
                      <Command.Item
                        key={s.username}
                        value={s.username}
                        onSelect={() =>
                          closeAndRun(() => {
                            if (s.school === 'dpshar' || s.school === 'cygnus') {
                              setSchool(s.school)
                            }
                            setView('students')
                            setSelectedStudent(s)
                          })
                        }
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[#D0D6E0] aria-selected:bg-white/[0.07] aria-selected:text-white"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="truncate font-medium text-[#F7F8F8]">
                            {s.display_name}
                          </span>
                          <span className="font-mono text-[11px] text-[#8A8F98]">
                            {s.username}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-[11px] text-[#8A8F98]">
                            {(s.section_name || '').replace('Class ', '')}
                          </span>
                          {st.tone !== 'active' && (
                            <Badge variant="caution">{st.label}</Badge>
                          )}
                          <ArrowRight className="h-3 w-3 text-[#6E737D]" />
                        </div>
                      </Command.Item>
                    )
                  })}
                </Command.Group>
              )}
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function CmdItem({
  icon,
  label,
  onSelect,
}: {
  icon: React.ReactNode
  label: string
  onSelect: () => void
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[#D0D6E0] aria-selected:bg-white/[0.07] aria-selected:text-white"
    >
      <span className="text-[#8A8F98]">{icon}</span>
      <span>{label}</span>
    </Command.Item>
  )
}
