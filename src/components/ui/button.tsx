import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E6AD2]/60 disabled:pointer-events-none disabled:opacity-45 cursor-pointer active:translate-y-[0.5px]',
  {
    variants: {
      variant: {
        default:
          'bg-[#5E6AD2] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#6B77E0]',
        secondary:
          'bg-[#141517] text-[#E3E5E8] border border-white/[0.08] hover:bg-[#1B1C20] hover:border-white/[0.14]',
        ghost:
          'text-[#8A8F98] hover:text-[#F7F8F8] hover:bg-white/[0.05]',
        outline:
          'border border-white/[0.08] bg-transparent text-[#D0D6E0] hover:bg-white/[0.04] hover:border-white/[0.15]',
      },
      size: {
        default: 'h-8 px-3.5',
        sm: 'h-7 px-2.5 text-[11px]',
        lg: 'h-9 px-4 text-sm',
        icon: 'h-8 w-8',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  ),
)
Button.displayName = 'Button'
