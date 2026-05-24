import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Star } from 'lucide-react'
import type { MarketAsset } from '../../types'
import { formatPrice, formatPercent, formatMarketCap, formatVolume } from '../../utils/formatters'
import clsx from 'clsx'

interface MarketCardProps {
  asset: MarketAsset
  isWatched?: boolean
  onWatchlistToggle?: (symbol: string) => void
  onClick?: (asset: MarketAsset) => void
  delay?: number
}

export default function MarketCard({
  asset,
  isWatched = false,
  onWatchlistToggle,
  onClick,
  delay = 0,
}: MarketCardProps) {
  const isPositive = asset.changePercent >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      whileHover={{ y: -2 }}
      onClick={() => onClick?.(asset)}
      className="bg-surface/80 backdrop-blur-md border border-border/50 rounded-2xl p-4 cursor-pointer
        hover:border-primary/30 transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {asset.logoUrl ? (
            <img src={asset.logoUrl} alt={asset.name} className="w-10 h-10 rounded-full" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
              <span className="text-white text-sm font-bold">
                {asset.symbol.slice(0, 2)}
              </span>
            </div>
          )}
          <div>
            <p className="font-semibold text-text-primary">{asset.symbol}</p>
            <p className="text-xs text-text-muted">{asset.name}</p>
          </div>
        </div>

        {onWatchlistToggle && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onWatchlistToggle(asset.symbol)
            }}
            className={clsx(
              'p-1.5 rounded-lg transition-colors',
              isWatched
                ? 'text-warning hover:text-warning/70'
                : 'text-text-muted hover:text-warning'
            )}
          >
            <Star size={16} fill={isWatched ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="mb-3">
        <p className="text-2xl font-bold text-text-primary">
          ${formatPrice(asset.price)}
        </p>
        <div
          className={clsx(
            'flex items-center gap-1 text-sm font-medium mt-1',
            isPositive ? 'text-teal' : 'text-accent'
          )}
        >
          {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          <span>{formatPercent(asset.changePercent)}</span>
          <span className="text-text-muted font-normal">
            (${Math.abs(asset.change).toFixed(2)})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-border/50">
        {asset.marketCap && (
          <div>
            <p className="text-xs text-text-muted">Market Cap</p>
            <p className="text-xs font-medium text-text-primary">
              {formatMarketCap(asset.marketCap)}
            </p>
          </div>
        )}
        <div>
          <p className="text-xs text-text-muted">Volume</p>
          <p className="text-xs font-medium text-text-primary">{formatVolume(asset.volume)}</p>
        </div>
        {asset.high24h && (
          <div>
            <p className="text-xs text-text-muted">24h High</p>
            <p className="text-xs font-medium text-teal">${formatPrice(asset.high24h)}</p>
          </div>
        )}
        {asset.low24h && (
          <div>
            <p className="text-xs text-text-muted">24h Low</p>
            <p className="text-xs font-medium text-accent">${formatPrice(asset.low24h)}</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}
