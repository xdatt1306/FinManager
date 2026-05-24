import { motion } from 'framer-motion'
import { Brain, TrendingUp, TrendingDown, Lightbulb, Target } from 'lucide-react'
import type { AIInsight } from '../../types'
import { formatCurrency } from '../../utils/formatters'
import Badge from '../ui/Badge'
import clsx from 'clsx'

interface AIInsightCardProps {
  insight: AIInsight
  delay?: number
  currency?: string
}

const typeConfig = {
  SPENDING_PATTERN: { icon: TrendingDown, color: '#ff6b6b', label: 'Spending Pattern' },
  SAVING_TIP: { icon: Lightbulb, color: '#ffd93d', label: 'Saving Tip' },
  BUDGET_RECOMMENDATION: { icon: Target, color: '#6c63ff', label: 'Budget Tip' },
  INVESTMENT_IDEA: { icon: TrendingUp, color: '#00d4aa', label: 'Investment Idea' },
}

const impactVariant: Record<string, 'error' | 'warning' | 'success'> = {
  HIGH: 'error',
  MEDIUM: 'warning',
  LOW: 'success',
}

export default function AIInsightCard({ insight, delay = 0, currency = 'USD' }: AIInsightCardProps) {
  const config = typeConfig[insight.type]
  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-surface/80 backdrop-blur-md border border-border/50 rounded-2xl p-4 hover:border-primary/30 transition-all duration-300"
    >
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
          style={{ backgroundColor: `${config.color}20` }}
        >
          <Icon size={16} style={{ color: config.color }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-medium" style={{ color: config.color }}>
              {config.label}
            </span>
            <Badge variant={impactVariant[insight.impact]}>
              {insight.impact} Impact
            </Badge>
          </div>

          <h4 className="text-sm font-semibold text-text-primary mb-1">{insight.title}</h4>
          <p className="text-xs text-text-secondary leading-relaxed">{insight.description}</p>

          {insight.potentialSavings && (
            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-xs text-text-muted">Potential savings:</span>
              <span className="text-xs font-semibold text-teal">
                {formatCurrency(insight.potentialSavings, currency)}
              </span>
            </div>
          )}

          {insight.suggestedAction && (
            <div className="mt-2 bg-primary/5 border border-primary/10 rounded-lg px-3 py-2">
              <p className="text-xs text-primary font-medium">
                💡 {insight.suggestedAction}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
