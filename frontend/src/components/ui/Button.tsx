import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import Spinner from './Spinner'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-primary text-white font-semibold hover:opacity-90 hover:shadow-glow-primary disabled:opacity-50',
  secondary:
    'bg-surface-2 text-text-primary font-semibold border border-border hover:border-primary/50 disabled:opacity-50',
  ghost:
    'text-text-secondary hover:text-text-primary hover:bg-white/5 disabled:opacity-50',
  danger:
    'bg-accent/20 text-accent font-semibold border border-accent/30 hover:bg-accent/30 disabled:opacity-50',
  success:
    'bg-teal/20 text-teal font-semibold border border-teal/30 hover:bg-teal/30 disabled:opacity-50',
  outline:
    'border border-border text-text-secondary font-semibold hover:border-primary/50 hover:text-primary disabled:opacity-50',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm rounded-lg',
  md: 'h-10 px-5 text-sm rounded-xl',
  lg: 'h-12 px-7 text-base rounded-xl',
  icon: 'h-10 w-10 rounded-xl',
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      children,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: disabled || isLoading ? 1 : 0.96 }}
        whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
        transition={{ duration: 0.15 }}
        className={clsx(
          'inline-flex items-center justify-center gap-2 transition-all duration-200',
          'cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && 'w-full',
          (disabled || isLoading) && 'cursor-not-allowed',
          className
        )}
        disabled={disabled || isLoading}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        {isLoading ? (
          <Spinner size="sm" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        {children}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </motion.button>
    )
  }
)

Button.displayName = 'Button'

export default Button
