import { forwardRef, type HTMLAttributes } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean
  glow?: boolean
  gradient?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ hover = false, glow = false, gradient = false, padding = 'md', children, className, ...props }, ref) => {
    const Comp = hover ? motion.div : 'div'
    const motionProps = hover
      ? {
          whileHover: { y: -2, boxShadow: '0 8px 40px rgba(0,0,0,0.4)' },
          transition: { duration: 0.2 },
        }
      : {}

    return (
      <Comp
        ref={ref}
        {...motionProps}
        className={clsx(
          'bg-surface/80 backdrop-blur-md border border-border/50 rounded-2xl',
          paddingClasses[padding],
          hover && 'cursor-pointer transition-all duration-300 hover:border-primary/30',
          glow && 'shadow-glow-primary',
          gradient && 'bg-gradient-card',
          className
        )}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </Comp>
    )
  }
)

Card.displayName = 'Card'

export const CardHeader = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => (
  <div className={clsx('flex items-center justify-between mb-4', className)}>{children}</div>
)

export const CardTitle = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => (
  <h3 className={clsx('text-base font-semibold text-text-primary', className)}>{children}</h3>
)

export default Card
