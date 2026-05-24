import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import type { MarketAsset } from '../../types'
import { formatPrice, formatPercent } from '../../utils/formatters'
import clsx from 'clsx'

interface MarketOverviewProps {
  assets: MarketAsset[]
  onAssetClick?: (asset: MarketAsset) => void
}

export default function MarketOverview({ assets, onAssetClick }: MarketOverviewProps) {
  if (!assets.length) {
    return (
      <div className="flex items-center justify-center py-8 text-text-muted text-sm">
        No market data available
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {assets.slice(0, 6).map((asset, i) => {
        const isPositive = asset.changePercent >= 0

        return (
          <motion.div
            key={asset.symbol}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onAssetClick?.(asset)}
            className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {asset.logoUrl ? (
                <img src={asset.logoUrl} alt={asset.name} className="w-8 h-8 rounded-full" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
                  <span className="text-white text-xs font-bold">
                    {asset.symbol.slice(0, 2)}
                  </span>
                </div>
              )}
              <div>
                <p className="text-sm font-semibold text-text-primary">{asset.symbol}</p>
                <p className="text-xs text-text-muted truncate max-w-24">{asset.name}</p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm font-semibold text-text-primary">
                ${formatPrice(asset.price)}
              </p>
              <div
                className={clsx(
                  'flex items-center gap-0.5 text-xs font-medium justify-end',
                  isPositive ? 'text-teal' : 'text-accent'
                )}
              >
                {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                {formatPercent(asset.changePercent)}
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
