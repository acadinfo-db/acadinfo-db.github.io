import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Calendar,
  Copy,
  Hash,
  Mail,
  Phone,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react'
import { useMemo } from 'react'
import { useWorkspace } from '@/context/WorkspaceContext'
import {
  activityScore,
  formatGender,
  formatShortDate,
  getStatusMeta,
  isProtectedUser,
} from '@/lib/utils'
import { Badge } from './ui/badge'

export function StudentSheet() {
  const {
    selectedStudent,
    setSelectedStudent,
    schoolStudents,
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

  const protected_ = isProtectedUser(selectedStudent)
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
                className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[3px]"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 34, stiffness: 340 }}
                className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#EDEDF0]/10 bg-[#08080C] shadow-2xl shadow-black focus:outline-none"
              >
                {/* Header */}
                <div className="flex items-start justify-between border-b border-[#EDEDF0]/[0.07] px-6 py-5">
                  <div className="space-y-1.5 pr-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Dialog.Title className="font-serif-display text-2xl tracking-tight text-[#EDEDF0]">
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
                    <Dialog.Description className="flex items-center gap-2 text-xs text-[#8B8B96]">
                      <span>{protected_ ? '••••••••' : selectedStudent.username}</span>
                      <span>·</span>
                      <span>{selectedStudent.section_name || 'No section'}</span>
                      <span>·</span>
                      <span>{formatGender(selectedStudent.gender)}</span>
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="rounded-full border border-[#EDEDF0]/10 bg-[#EDEDF0]/[0.04] p-1.5 text-[#8B8B96] transition-colors hover:bg-[#EDEDF0]/10 hover:text-white cursor-pointer"
                      aria-label="Close inspector"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                  {/* Score Strip */}
                  <div className="grid grid-cols-3 divide-x divide-[#EDEDF0]/[0.07] rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0D0D12]">
                    <div className="p-4">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#8B8B96]">
                        <Trophy className="h-3 w-3 text-[#EDEDF0]" />
                        Score
                      </div>
                      <div className="mt-1.5 text-lg font-semibold tabular-nums text-[#EDEDF0]">
                        {score.toLocaleString()}
                      </div>
                      {rankInSchool && (
                        <div className="mt-0.5 text-[11px] text-[#8B8B96]">
                          Rank #{rankInSchool}
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="text-[11px] text-[#8B8B96]">Coins</div>
                      <div className="mt-1.5 text-lg font-semibold tabular-nums text-amber-400">
                        {(selectedStudent.coins || 0).toLocaleString()}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#55555F]">
                        1× weight
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-1 text-[11px] text-[#8B8B96]">
                        <Sparkles className="h-3 w-3 text-[#A5B4FC]" />
                        Gems
                      </div>
                      <div className="mt-1.5 text-lg font-semibold tabular-nums text-[#A5B4FC]">
                        {(selectedStudent.gems || 0).toLocaleString()}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#55555F]">
                        50× weight
                      </div>
                    </div>
                  </div>

                  {/* Contact & Identity */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-medium text-[#8B8B96]">
                      Contact &amp; Credentials
                    </h3>

                    <div className="divide-y divide-[#EDEDF0]/[0.06] rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0D0D12]">
                      <DetailRow
                        icon={<Phone className="h-3.5 w-3.5" />}
                        label="Phone"
                        value={protected_ ? null : selectedStudent.phone_number}
                        redacted={protected_}
                        onAction={
                          !protected_ && selectedStudent.phone_number
                            ? () => copyText(selectedStudent.phone_number!, 'phone')
                            : undefined
                        }
                      />
                      <DetailRow
                        icon={<Mail className="h-3.5 w-3.5" />}
                        label="Email"
                        value={protected_ ? null : selectedStudent.email}
                        redacted={protected_}
                        onAction={
                          !protected_ && selectedStudent.email
                            ? () => copyText(selectedStudent.email!, 'email')
                            : undefined
                        }
                      />
                      <DetailRow
                        icon={<Hash className="h-3.5 w-3.5" />}
                        label="Student ID"
                        value={protected_ ? null : selectedStudent.student_id ? String(selectedStudent.student_id) : null}
                        redacted={protected_}
                        onAction={
                          !protected_ && selectedStudent.student_id
                            ? () => copyText(String(selectedStudent.student_id), 'ID')
                            : undefined
                        }
                      />
                      <DetailRow
                        icon={<Hash className="h-3.5 w-3.5" />}
                        label="Refer Code"
                        value={protected_ ? null : selectedStudent.student_refer_code}
                        redacted={protected_}
                        onAction={
                          !protected_ && selectedStudent.student_refer_code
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

                  {/* Academic & Platform Telemetry (when enriched) */}
                  {(selectedStudent.curr_league_name ||
                    selectedStudent.plan_name ||
                    selectedStudent.subjects ||
                    selectedStudent.total_earned_coins != null ||
                    (selectedStudent.ally_queries_used ?? 0) > 0) && (
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-medium text-[#8B8B96]">
                        Platform Telemetry
                      </h3>
                      <div className="divide-y divide-[#EDEDF0]/[0.06] rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0D0D12]">
                        {selectedStudent.curr_league_name && (
                          <DetailRow
                            icon={<Trophy className="h-3.5 w-3.5" />}
                            label="League"
                            value={
                              selectedStudent.curr_tier_num != null
                                ? `${selectedStudent.curr_league_name} · Tier ${selectedStudent.curr_tier_num}`
                                : selectedStudent.curr_league_name
                            }
                          />
                        )}
                        {selectedStudent.total_earned_coins != null && (
                          <DetailRow
                            icon={<Sparkles className="h-3.5 w-3.5" />}
                            label="Lifetime Coins"
                            value={selectedStudent.total_earned_coins.toLocaleString()}
                          />
                        )}
                        {selectedStudent.plan_name && (
                          <DetailRow
                            icon={<Hash className="h-3.5 w-3.5" />}
                            label="Plan"
                            value={
                              selectedStudent.plan_expired
                                ? `${selectedStudent.plan_name} (Expired)`
                                : selectedStudent.plan_name
                            }
                          />
                        )}
                        {(selectedStudent.ally_queries_used ?? 0) > 0 && (
                          <DetailRow
                            icon={<Sparkles className="h-3.5 w-3.5" />}
                            label="Ally AI Queries"
                            value={String(selectedStudent.ally_queries_used)}
                          />
                        )}
                        {(selectedStudent.revision_tests_used ?? 0) > 0 && (
                          <DetailRow
                            icon={<Hash className="h-3.5 w-3.5" />}
                            label="Revision Tests"
                            value={String(selectedStudent.revision_tests_used)}
                          />
                        )}
                        {selectedStudent.badges_earned != null && (
                          <DetailRow
                            icon={<Trophy className="h-3.5 w-3.5" />}
                            label="Badges Earned"
                            value={String(selectedStudent.badges_earned)}
                          />
                        )}
                        {selectedStudent.subjects && (
                          <DetailRow
                            icon={<Hash className="h-3.5 w-3.5" />}
                            label="Subjects"
                            value={selectedStudent.subjects}
                          />
                        )}
                      </div>
                    </div>
                  )}

                  {/* Lifecycle Timeline */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-medium text-[#8B8B96]">
                      Sync Lifecycle
                    </h3>
                    <div className="divide-y divide-[#EDEDF0]/[0.06] rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0D0D12]">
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
  redacted,
}: {
  icon: React.ReactNode
  label: string
  value: string | null | undefined
  onAction?: () => void
  redacted?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="flex items-center gap-2 text-xs text-[#8B8B96]">
        {icon}
        <span>{label}</span>
      </div>
      {redacted ? (
        <span className="select-none text-xs tracking-widest text-[#55555F]">
          ••••••••
        </span>
      ) : value ? (
        <button
          type="button"
          onClick={onAction}
          disabled={!onAction}
          className={`flex items-center gap-1.5 truncate text-xs tabular-nums ${
            onAction
              ? 'cursor-pointer text-[#EDEDF0] hover:text-white'
              : 'cursor-default text-[#C8C8D2]'
          }`}
          title={onAction ? 'Click to copy' : ''}
        >
          <span className="truncate max-w-[210px]">{value}</span>
          {onAction && <Copy className="h-3 w-3 shrink-0 text-[#55555F]" />}
        </button>
      ) : (
        <span className="text-xs text-[#55555F]">—</span>
      )}
    </div>
  )
}
