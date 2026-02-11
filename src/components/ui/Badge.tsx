import * as React from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    const variants = {
      default: 'bg-cockpit-card border-cockpit-border text-cockpit-text',
      success: 'bg-green-500/20 border-green-500/50 text-green-400',
      warning: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400',
      danger: 'bg-red-500/20 border-red-500/50 text-red-400',
      info: 'bg-blue-500/20 border-blue-500/50 text-blue-400',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
          variants[variant],
          className
        )}
        {...props}
      />
    )
  }
)
Badge.displayName = 'Badge'

export { Badge }
