import clsx from 'clsx'

type BadgeVariant = 'success' | 'error' | 'warning' | 'info' | 'default' | 'primary'
type BadgeSize = 'sm' | 'md'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  size?: BadgeSize
  className?: string
  dot?: boolean
}

const variantClasses: Record<BadgeVariant, string> = {
  success: 'bg-teal/20 text-teal',
  error: 'bg-accent/20 text-accent',
  warning: 'bg-warning/20 text-warning',
  info: 'bg-primary/20 text-primary',
  primary: 'bg-primary text-white',
  default: 'bg-surface-2 text-text-secondary border border-border',
}

const dotClasses: Record<BadgeVariant, string> = {
  success: 'bg-teal',
  error: 'bg-accent',
  warning: 'bg-warning',
  info: 'bg-primary',
  primary: 'bg-white',
  default: 'bg-text-muted',
}

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-2.5 py-1',
}

export default function Badge({
  children,
  variant = 'default',
  size = 'sm',
  className,
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 font-medium rounded-full',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      {dot && (
        <span
          className={clsx('w-1.5 h-1.5 rounded-full shrink-0', dotClasses[variant])}
        />
      )}
      {children}
    </span>
  )
}
