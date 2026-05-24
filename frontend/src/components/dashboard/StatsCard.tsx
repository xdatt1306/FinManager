import { motion } from 'framer-motion'
import { type LucideIcon } from 'lucide-react'
import { formatCurrency, formatPercent } from '../../utils/formatters'
import clsx from 'clsx'

interface StatsCardProps {
  title: string
  value: number
  change?: number
  changePercent?: number
  icon: LucideIcon
  iconColor?: string
  currency?: string
  prefix?: string
  suffix?: string
  delay?: number
}

export default function StatsCard({
  title,
  value,
  change,
  changePercent,
  icon: Icon,
  iconColor = '#6c63ff',
  currency = 'USD',
  delay = 0,
}: StatsCardProps) {
  const isPositive = (changePercent ?? change ?? 0) >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="bg-surface/80 backdrop-blur-md border border-border/50 rounded-2xl p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${iconColor}20` }}
        >
          <Icon size={20} style={{ color: iconColor }} />
        </div>
        {changePercent !== undefined && (
          <div
            className={clsx(
              'flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg',
              isPositive
                ? 'bg-teal/15 text-teal'
                : 'bg-accent/15 text-accent'
            )}
          >
            {isPositive ? '↑' : '↓'} {formatPercent(Math.abs(changePercent))}
          </div>
        )}
      </div>

      <div>
        <p className="text-2xl font-bold text-text-primary mb-1">
          {formatCurrency(value, currency)}
        </p>
        <p className="text-sm text-text-muted">{title}</p>
      </div>
    </motion.div>
  )
}
