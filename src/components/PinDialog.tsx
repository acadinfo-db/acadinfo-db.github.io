import React, { useEffect, useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { KeyRound, X } from 'lucide-react'
import { useWorkspace } from '@/context/WorkspaceContext'
import { Button } from './ui/button'

export function PinDialog() {
  const { pinOpen, setPinOpen, unlockPin } = useWorkspace()
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (pinOpen) {
      setPin('')
      setError(false)
      setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [pinOpen])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!unlockPin(pin)) {
      setError(true)
      setPin('')
      inputRef.current?.focus()
    }
  }

  return (
    <Dialog.Root open={pinOpen} onOpenChange={setPinOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/[0.1] bg-[#141516] p-6 shadow-2xl shadow-black/80 focus:outline-none">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#5E6AD2]/30 bg-[#5E6AD2]/15 text-[#A5B4FC]">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <Dialog.Title className="text-sm font-semibold text-[#F7F8F8]">
                  Restricted Access
                </Dialog.Title>
                <Dialog.Description className="text-xs text-[#8A8F98]">
                  Enter PIN to reveal protected credentials & exports
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="rounded-lg p-1 text-[#8A8F98] hover:bg-white/[0.06] hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <input
              ref={inputRef}
              type="password"
              maxLength={10}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value)
                setError(false)
              }}
              placeholder="••••"
              autoComplete="off"
              className={`h-11 w-full rounded-xl border bg-[#08090A] px-4 text-center font-mono text-lg tracking-[0.45em] text-[#F7F8F8] placeholder:text-[#4E525B] focus:outline-none focus:ring-2 ${
                error
                  ? 'border-red-500/50 focus:ring-red-500/40'
                  : 'border-white/[0.1] focus:ring-[#5E6AD2]/60'
              }`}
            />
            {error && (
              <p className="text-center font-mono text-[11px] text-red-400">
                Incorrect PIN
              </p>
            )}
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPinOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="default">
                Unlock Session
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
