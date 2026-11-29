import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-tight transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[#EDEDF0]/10 bg-[#EDEDF0]/[0.04] text-[#C8C8D2]',
        accent: 'border-[#6366F1]/30 bg-[#6366F1]/12 text-[#A5B4FC]',
        positive: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
        caution: 'border-amber-500/25 bg-amber-500/10 text-amber-400',
        danger: 'border-red-500/25 bg-red-500/10 text-red-400',
        muted: 'border-[#EDEDF0]/[0.07] bg-transparent text-[#8B8B96]',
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
