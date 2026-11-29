import { motion } from 'framer-motion'
import { Copy, KeyRound, Lock, LockOpen } from 'lucide-react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { censorEmail, censorPassword } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SpotlightCard } from '@/components/ui/spotlight-card'

export function TeachersPage() {
  const { schoolTeachers, isAuthed, requestPin, copyText } = useWorkspace()

  const cracked = schoolTeachers.filter((t) => t.password_found).length
  const locked = schoolTeachers.length - cracked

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
            Workspace / Faculty
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#F7F8F8]">
            Teachers
          </h1>
        </div>

        <Button
          variant={isAuthed ? 'outline' : 'default'}
          size="sm"
          onClick={() => requestPin()}
          disabled={isAuthed}
        >
          {isAuthed ? (
            <>
              <LockOpen className="h-3.5 w-3.5 text-emerald-400" />
              Credentials Unlocked
            </>
          ) : (
            <>
              <KeyRound className="h-3.5 w-3.5" />
              Enter PIN to Reveal
            </>
          )}
        </Button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-3">
        <SpotlightCard className="p-4">
          <div className="text-xs text-[#8A8F98]">Discovered</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F7F8F8]">
            {schoolTeachers.length}
          </div>
        </SpotlightCard>
        <SpotlightCard className="p-4">
          <div className="text-xs text-[#8A8F98]">Cracked</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-400">
            {cracked}
          </div>
        </SpotlightCard>
        <SpotlightCard className="p-4">
          <div className="text-xs text-[#8A8F98]">Locked</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#8A8F98]">
            {locked}
          </div>
        </SpotlightCard>
      </div>

      {schoolTeachers.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.07] bg-[#0F1011] py-16 text-center">
          <p className="text-sm font-medium text-[#D0D6E0]">
            No teacher accounts for this school
          </p>
          <p className="mt-1 text-xs text-[#6E737D]">
            Switch to DPS Harni to inspect discovered faculty accounts.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {schoolTeachers.map((t) => {
            const emailDisplay = isAuthed ? t.username : censorEmail(t.username)
            const pwdDisplay =
              t.password_found && t.password
                ? isAuthed
                  ? t.password
                  : censorPassword(t.password)
                : null
            const classes = t.classes?.classes || []

            return (
              <SpotlightCard key={t.username} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#F7F8F8]">
                      {t.name}
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        isAuthed
                          ? copyText(t.username, 'email')
                          : requestPin()
                      }
                      className="mt-1 flex items-center gap-1.5 font-mono text-xs text-[#8A8F98] hover:text-[#D0D6E0] cursor-pointer"
                    >
                      <span>{emailDisplay}</span>
                      {isAuthed && <Copy className="h-3 w-3 text-[#6E737D]" />}
                    </button>
                  </div>
                  <Badge variant={t.password_found ? 'positive' : 'muted'}>
                    {t.password_found ? 'Cracked' : 'Locked'}
                  </Badge>
                </div>

                <div className="mt-4 divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-[#0B0C0E]">
                  {pwdDisplay && (
                    <div className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                      <span className="text-[#8A8F98]">Password</span>
                      <button
                        type="button"
                        onClick={() =>
                          isAuthed && t.password
                            ? copyText(t.password, 'password')
                            : requestPin()
                        }
                        className="flex items-center gap-1.5 font-mono text-[#E3E5E8] hover:text-white cursor-pointer"
                      >
                        <span>{pwdDisplay}</span>
                        {!isAuthed ? (
                          <Lock className="h-3 w-3 text-[#6E737D]" />
                        ) : (
                          <Copy className="h-3 w-3 text-[#6E737D]" />
                        )}
                      </button>
                    </div>
                  )}
                  {t.profile?.teacher_id && (
                    <div className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                      <span className="text-[#8A8F98]">Teacher ID</span>
                      <span className="font-mono text-[#D0D6E0]">
                        {t.profile.teacher_id}
                      </span>
                    </div>
                  )}
                </div>

                {classes.length > 0 && (
                  <div className="mt-4">
                    <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#6E737D]">
                      Class Assignments ({classes.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {classes.map((c) => (
                        <span
                          key={c.class_id}
                          className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-[#141517] px-2 py-1 font-mono text-[11px] text-[#D0D6E0]"
                        >
                          <span>{c.class_name}</span>
                          <span className="text-[#6E737D]">
                            {c.student_count}s
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </SpotlightCard>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
