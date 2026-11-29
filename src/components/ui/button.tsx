import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-xs font-medium tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]/60 disabled:pointer-events-none disabled:opacity-45 cursor-pointer active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-[#EDEDF0] text-[#050507] hover:bg-white shadow-sm',
        accent:
          'bg-[#6366F1] text-white hover:bg-[#5558E6]',
        secondary:
          'bg-[#111116] text-[#EDEDF0] border border-[#EDEDF0]/10 hover:bg-[#181820] hover:border-[#EDEDF0]/20',
        ghost:
          'text-[#8B8B96] hover:text-[#EDEDF0] hover:bg-[#EDEDF0]/[0.05]',
        outline:
          'border border-[#EDEDF0]/12 bg-transparent text-[#C8C8D2] hover:bg-[#EDEDF0]/[0.04] hover:border-[#EDEDF0]/22',
      },
      size: {
        default: 'h-8 px-4',
        sm: 'h-7 px-3 text-[11px]',
        lg: 'h-10 px-6 text-sm',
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
