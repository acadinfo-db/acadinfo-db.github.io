import { motion } from 'framer-motion'
import { Copy } from 'lucide-react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { Badge } from '@/components/ui/badge'

export function TeachersPage() {
  const { schoolTeachers, copyText } = useWorkspace()

  const cracked = schoolTeachers.filter((t) => t.password_found).length
  const locked = schoolTeachers.length - cracked

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="space-y-6"
    >
      <div className="border-b border-[#EDEDF0]/[0.07] pb-6">
        <p className="text-xs font-medium text-[#8B8B96]">Faculty</p>
        <h1 className="mt-1 font-serif-display text-3xl tracking-tight text-[#EDEDF0] sm:text-4xl">
          Teachers
        </h1>
      </div>

      {/* Architectural Summary Strip */}
      <div className="grid grid-cols-3 divide-x divide-[#EDEDF0]/[0.07] overflow-hidden rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F]">
        <div className="p-5">
          <div className="text-xs text-[#8B8B96]">Discovered</div>
          <div className="mt-2 font-serif-display text-3xl tabular-nums text-[#EDEDF0]">
            {schoolTeachers.length}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#8B8B96]">Recovered</div>
          <div className="mt-2 font-serif-display text-3xl tabular-nums text-emerald-400">
            {cracked}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#8B8B96]">Locked</div>
          <div className="mt-2 font-serif-display text-3xl tabular-nums text-[#8B8B96]">
            {locked}
          </div>
        </div>
      </div>

      {schoolTeachers.length === 0 ? (
        <div className="rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] py-16 text-center">
          <p className="text-sm font-medium text-[#C8C8D2]">
            No teacher accounts for this school
          </p>
          <p className="mt-1 text-xs text-[#55555F]">
            Switch to DPS Harni to inspect discovered faculty accounts.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {schoolTeachers.map((t) => {
            const classes = t.classes?.classes || []

            return (
              <div
                key={t.username}
                className="rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] p-5 transition-colors hover:border-[#EDEDF0]/[0.16]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif-display text-2xl text-[#EDEDF0]">
                      {t.name}
                    </h2>
                    <button
                      type="button"
                      onClick={() => copyText(t.username, 'email')}
                      className="mt-1 flex items-center gap-1.5 text-xs text-[#8B8B96] hover:text-[#EDEDF0] cursor-pointer"
                    >
                      <span>{t.username}</span>
                      <Copy className="h-3 w-3 text-[#55555F]" />
                    </button>
                  </div>
                  <Badge variant={t.password_found ? 'positive' : 'muted'}>
                    {t.password_found ? 'Recovered' : 'Locked'}
                  </Badge>
                </div>

                <div className="mt-4 divide-y divide-[#EDEDF0]/[0.06] rounded-xl border border-[#EDEDF0]/[0.06] bg-[#07070A]">
                  {t.password_found && t.password && (
                    <div className="flex items-center justify-between px-4 py-2.5 text-xs">
                      <span className="text-[#8B8B96]">Password</span>
                      <button
                        type="button"
                        onClick={() => copyText(t.password!, 'password')}
                        className="flex items-center gap-1.5 font-medium text-[#EDEDF0] hover:text-white cursor-pointer"
                      >
                        <span>{t.password}</span>
                        <Copy className="h-3 w-3 text-[#55555F]" />
                      </button>
                    </div>
                  )}
                  {t.profile?.teacher_id && (
                    <div className="flex items-center justify-between px-4 py-2.5 text-xs">
                      <span className="text-[#8B8B96]">Teacher ID</span>
                      <span className="tabular-nums text-[#C8C8D2]">
                        {t.profile.teacher_id}
                      </span>
                    </div>
                  )}
                </div>

                {classes.length > 0 && (
                  <div className="mt-4">
                    <div className="mb-2 text-[11px] font-medium text-[#55555F]">
                      Class Assignments ({classes.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {classes.map((c) => (
                        <span
                          key={c.class_id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#EDEDF0]/[0.08] bg-[#111116] px-2.5 py-1 text-[11px] text-[#C8C8D2]"
                        >
                          <span>{c.class_name}</span>
                          <span className="tabular-nums text-[#55555F]">
                            {c.student_count}s
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
