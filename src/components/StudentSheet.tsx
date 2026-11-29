import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Calendar,
  Copy,
  Hash,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react'
import { useMemo } from 'react'
import { useWorkspace } from '@/context/WorkspaceContext'
import {
  activityScore,
  censorEmail,
  censorPhone,
  formatGender,
  formatShortDate,
  getStatusMeta,
  isProtectedUser,
} from '@/lib/utils'
import { Badge } from './ui/badge'
import { Button } from './ui/button'

export function StudentSheet() {
  const {
    selectedStudent,
    setSelectedStudent,
    schoolStudents,
    isAuthed,
    requestPin,
    copyText,
  } = useWorkspace()

  const rankInSchool = useMemo(() => {
    if (!selectedStudent) return null
    const sorted = [...schoolStudents].sort(
      (a, b) => activityScore(b) - activityScore(a),
    )
    const idx = sorted.findIndex((s) => s.username === selectedStudent.username)
    return idx >= 0 ? idx + 1 : null
  }, [selectedStudent, schoolStudents])

  const protectedRow = isProtectedUser(selectedStudent)
  const masked = protectedRow && !isAuthed

  const statusMeta = getStatusMeta(selectedStudent?.status)
  const score = selectedStudent ? activityScore(selectedStudent) : 0

  return (
    <Dialog.Root
      open={!!selectedStudent}
      onOpenChange={(open) => !open && setSelectedStudent(null)}
    >
      <AnimatePresence>
        {selectedStudent && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px]"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 32, stiffness: 320 }}
                className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-white/[0.09] bg-[#0C0D0F] shadow-2xl shadow-black focus:outline-none"
              >
                {/* Header */}
                <div className="flex items-start justify-between border-b border-white/[0.07] px-6 py-5">
                  <div className="space-y-1.5 pr-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Dialog.Title className="text-base font-semibold tracking-tight text-[#F7F8F8]">
                        {selectedStudent.display_name}
                      </Dialog.Title>
                      <Badge
                        variant={
                          statusMeta.tone === 'active'
                            ? 'positive'
                            : statusMeta.tone === 'danger'
                              ? 'danger'
                              : 'caution'
                        }
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            statusMeta.tone === 'active'
                              ? 'bg-emerald-400'
                              : statusMeta.tone === 'danger'
                                ? 'bg-red-400'
                                : 'bg-amber-400'
                          }`}
                        />
                        {statusMeta.label}
                      </Badge>
                    </div>
                    <Dialog.Description className="flex items-center gap-2 font-mono text-xs text-[#8A8F98]">
                      <span>{selectedStudent.username}</span>
                      <span>·</span>
                      <span>{selectedStudent.section_name || 'No section'}</span>
                      <span>·</span>
                      <span>{formatGender(selectedStudent.gender)}</span>
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-1.5 text-[#8A8F98] transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
                      aria-label="Close inspector"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                  {/* Score Bento */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-white/[0.07] bg-[#121316] p-3.5">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#8A8F98]">
                        <Trophy className="h-3.5 w-3.5 text-[#F7F8F8]" />
                        Score
                      </div>
                      <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[#F7F8F8]">
                        {score.toLocaleString()}
                      </div>
                      {rankInSchool && (
                        <div className="mt-0.5 font-mono text-[10px] text-[#8A8F98]">
                          Rank #{rankInSchool}
                        </div>
                      )}
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#121316] p-3.5">
                      <div className="text-[11px] text-[#8A8F98]">Coins</div>
                      <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-amber-400">
                        {(selectedStudent.coins || 0).toLocaleString()}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-[#8A8F98]">
                        1× weight
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#121316] p-3.5">
                      <div className="flex items-center gap-1 text-[11px] text-[#8A8F98]">
                        <Sparkles className="h-3 w-3 text-[#818CF8]" />
                        Gems
                      </div>
                      <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[#818CF8]">
                        {(selectedStudent.gems || 0).toLocaleString()}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-[#8A8F98]">
                        50× weight
                      </div>
                    </div>
                  </div>

                  {/* Contact & Identity */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#8A8F98]">
                        Contact & Credentials
                      </h3>
                      {masked && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => requestPin()}
                        >
                          <Lock className="h-3 w-3" />
                          Unlock PIN
                        </Button>
                      )}
                      {protectedRow && isAuthed && (
                        <Badge variant="positive">
                          <ShieldCheck className="h-3 w-3" />
                          Unlocked
                        </Badge>
                      )}
                    </div>

                    <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#121316]">
                      <DetailRow
                        icon={<Phone className="h-3.5 w-3.5" />}
                        label="Phone"
                        value={
                          masked
                            ? censorPhone(selectedStudent.phone_number)
                            : selectedStudent.phone_number
                        }
                        onAction={
                          masked
                            ? () => requestPin()
                            : selectedStudent.phone_number
                              ? () =>
                                  copyText(
                                    selectedStudent.phone_number!,
                                    'phone',
                                  )
                              : undefined
                        }
                        masked={masked}
                      />
                      <DetailRow
                        icon={<Mail className="h-3.5 w-3.5" />}
                        label="Email"
                        value={
                          masked
                            ? censorEmail(selectedStudent.email)
                            : selectedStudent.email
                        }
                        onAction={
                          masked
                            ? () => requestPin()
                            : selectedStudent.email
                              ? () => copyText(selectedStudent.email!, 'email')
                              : undefined
                        }
                        masked={masked}
                      />
                      <DetailRow
                        icon={<Hash className="h-3.5 w-3.5" />}
                        label="Student ID"
                        value={String(selectedStudent.student_id)}
                        onAction={() =>
                          copyText(String(selectedStudent.student_id), 'ID')
                        }
                      />
                      <DetailRow
                        icon={<Hash className="h-3.5 w-3.5" />}
                        label="Refer Code"
                        value={selectedStudent.student_refer_code}
                        onAction={
                          selectedStudent.student_refer_code
                            ? () =>
                                copyText(
                                  selectedStudent.student_refer_code!,
                                  'refer code',
                                )
                            : undefined
                        }
                      />
                    </div>
                  </div>

                  {/* Lifecycle Timeline */}
                  <div className="space-y-2.5">
                    <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#8A8F98]">
                      Sync Lifecycle
                    </h3>
                    <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#121316]">
                      <DetailRow
                        icon={<Calendar className="h-3.5 w-3.5" />}
                        label="First seen"
                        value={formatShortDate(selectedStudent.first_seen)}
                      />
                      <DetailRow
                        icon={<Calendar className="h-3.5 w-3.5" />}
                        label="Last seen"
                        value={formatShortDate(selectedStudent.last_seen)}
                      />
                      <DetailRow
                        icon={<Hash className="h-3.5 w-3.5" />}
                        label="School"
                        value={selectedStudent.school_name || selectedStudent.school}
                      />
                      {typeof selectedStudent.consecutive_failures === 'number' &&
                        selectedStudent.consecutive_failures > 0 && (
                          <DetailRow
                            icon={<Hash className="h-3.5 w-3.5" />}
                            label="Missed syncs"
                            value={`${selectedStudent.consecutive_failures}`}
                          />
                        )}
                    </div>
                  </div>
                </div>
              </motion.aside>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}

function DetailRow({
  icon,
  label,
  value,
  onAction,
  masked,
}: {
  icon: React.ReactNode
  label: string
  value: string | null | undefined
  onAction?: () => void
  masked?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
      <div className="flex items-center gap-2 text-xs text-[#8A8F98]">
        {icon}
        <span>{label}</span>
      </div>
      {value ? (
        <button
          type="button"
          onClick={onAction}
          disabled={!onAction}
          className={`flex items-center gap-1.5 truncate font-mono text-xs ${
            onAction
              ? 'cursor-pointer text-[#E3E5E8] hover:text-white'
              : 'cursor-default text-[#D0D6E0]'
          }`}
          title={masked ? 'Click to unlock with PIN' : onAction ? 'Click to copy' : ''}
        >
          <span className="truncate max-w-[210px]">{value}</span>
          {onAction && !masked && (
            <Copy className="h-3 w-3 shrink-0 text-[#6E737D]" />
          )}
        </button>
      ) : (
        <span className="font-mono text-xs text-[#4E525B]">—</span>
      )}
    </div>
  )
}
