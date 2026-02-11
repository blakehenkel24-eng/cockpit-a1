import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-silver-300/20 text-silver-200 hover:bg-silver-300/30',
        secondary:
          'border-transparent bg-void-lighter text-silver-400 hover:bg-void-light',
        success:
          'border-transparent bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30',
        warning:
          'border-transparent bg-amber-500/20 text-amber-400 hover:bg-amber-500/30',
        destructive:
          'border-transparent bg-red-500/20 text-red-400 hover:bg-red-500/30',
        outline:
          'border-silver-300/30 text-silver-300 hover:bg-silver-300/10',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
