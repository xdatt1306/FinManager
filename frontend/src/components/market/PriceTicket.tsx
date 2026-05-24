import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import type { MarketAsset } from '../../types'
import { formatPrice, formatPercent } from '../../utils/formatters'
import clsx from 'clsx'
import { useEffect, useState } from 'react'

interface PriceTicketProps {
  asset: MarketAsset
  compact?: boolean
}

export default function PriceTicket({ asset, compact = false }: PriceTicketProps) {
  const [prevPrice, setPrevPrice] = useState(asset.price)
  const [priceDir, setPriceDir] = useState<'up' | 'down' | null>(null)
  const isPositive = asset.changePercent >= 0

  useEffect(() => {
    if (asset.price !== prevPrice) {
      setPriceDir(asset.price > prevPrice ? 'up' : 'down')
      setPrevPrice(asset.price)
      const t = setTimeout(() => setPriceDir(null), 1000)
      return () => clearTimeout(t)
    }
  }, [asset.price, prevPrice])

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <span
          className={clsx(
            'text-sm font-bold transition-colors duration-300',
            priceDir === 'up' ? 'text-teal' : priceDir === 'down' ? 'text-accent' : 'text-text-primary'
          )}
        >
          ${formatPrice(asset.price)}
        </span>
        <span
          className={clsx('text-xs font-medium', isPositive ? 'text-teal' : 'text-accent')}
        >
          {formatPercent(asset.changePercent)}
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between p-3 bg-surface-2 rounded-xl">
      <div className="flex items-center gap-3">
        {asset.logoUrl ? (
          <img src={asset.logoUrl} alt={asset.symbol} className="w-8 h-8 rounded-full" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
            <span className="text-white text-xs font-bold">{asset.symbol.slice(0, 2)}</span>
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-text-primary">{asset.symbol}</p>
          <p className="text-xs text-text-muted">{asset.type}</p>
        </div>
      </div>

      <div className="text-right">
        <AnimatePresence mode="wait">
          <motion.p
            key={asset.price}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className={clsx(
              'text-sm font-bold transition-colors',
              priceDir === 'up' ? 'text-teal' : priceDir === 'down' ? 'text-accent' : 'text-text-primary'
            )}
          >
            ${formatPrice(asset.price)}
          </motion.p>
        </AnimatePresence>
        <div
          className={clsx(
            'flex items-center gap-0.5 text-xs font-medium justify-end',
            isPositive ? 'text-teal' : 'text-accent'
          )}
        >
          {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
          {formatPercent(asset.changePercent)}
        </div>
      </div>
    </div>
  )
}
