import React from 'react'
import { cn } from '@/lib/utils'

interface SurfaceCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export function SpotlightCard({
  children,
  className,
  ...props
}: SurfaceCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-[#EDEDF0]/[0.08] bg-[#0B0B0F] transition-colors duration-200 hover:border-[#EDEDF0]/[0.15]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
