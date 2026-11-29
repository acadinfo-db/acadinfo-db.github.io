import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium tracking-tight transition-colors',
  {
    variants: {
      variant: {
        default: 'border-white/[0.08] bg-white/[0.04] text-[#D0D6E0]',
        accent: 'border-[#5E6AD2]/30 bg-[#5E6AD2]/15 text-[#A5B4FC]',
        positive: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
        caution: 'border-amber-500/25 bg-amber-500/10 text-amber-400',
        danger: 'border-red-500/25 bg-red-500/10 text-red-400',
        muted: 'border-white/[0.06] bg-white/[0.02] text-[#8A8F98]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}
