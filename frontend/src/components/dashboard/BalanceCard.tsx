import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { formatCurrency, formatPercent } from '../../utils/formatters'
import clsx from 'clsx'

interface BalanceCardProps {
  balance: number
  change: number
  changePercent: number
  currency?: string
  period?: string
}

export default function BalanceCard({
  balance,
  change,
  changePercent,
  currency = 'USD',
  period = 'vs last month',
}: BalanceCardProps) {
  const [hidden, setHidden] = useState(false)
  const isPositive = change >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl p-6"
      style={{
        background: 'linear-gradient(135deg, #6c63ff 0%, #00d4aa 100%)',
      }}
    >
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-28 h-28 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <p className="text-white/70 text-sm font-medium">Total Balance</p>
          <button
            onClick={() => setHidden(!hidden)}
            className="text-white/70 hover:text-white transition-colors"
          >
            {hidden ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <motion.div
          key={hidden ? 'hidden' : 'visible'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-4xl font-bold text-white mb-4 tracking-tight"
        >
          {hidden ? '••••••' : formatCurrency(balance, currency)}
        </motion.div>

        <div className="flex items-center gap-2">
          <div
            className={clsx(
              'flex items-center gap-1 px-2 py-1 rounded-lg text-sm font-semibold',
              isPositive
                ? 'bg-white/20 text-white'
                : 'bg-black/20 text-white'
            )}
          >
            {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {formatPercent(changePercent)}
          </div>
          <span className="text-white/60 text-sm">{period}</span>
        </div>
      </div>
    </motion.div>
  )
}
