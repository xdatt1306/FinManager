import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Search, RefreshCw, Star } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import Card, { CardHeader, CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import MarketCard from '../components/market/MarketCard'
import PriceTicket from '../components/market/PriceTicket'
import AreaChart from '../components/charts/AreaChart'
import { generateMockCryptoData } from '../utils/helpers'
import type { MarketAsset } from '../types'
import clsx from 'clsx'

const CRYPTO_ASSETS: MarketAsset[] = [
  { symbol: 'BTC', name: 'Bitcoin', type: 'CRYPTO', price: 67542.30, change: 1823.5, changePercent: 2.77, volume: 28_400_000_000, marketCap: 1_320_000_000_000, high24h: 68200, low24h: 65800, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'ETH', name: 'Ethereum', type: 'CRYPTO', price: 3812.80, change: -45.2, changePercent: -1.17, volume: 14_200_000_000, marketCap: 456_000_000_000, high24h: 3900, low24h: 3750, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'BNB', name: 'BNB', type: 'CRYPTO', price: 432.50, change: 12.8, changePercent: 3.05, volume: 1_800_000_000, marketCap: 66_000_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'SOL', name: 'Solana', type: 'CRYPTO', price: 152.30, change: 8.4, changePercent: 5.84, volume: 2_800_000_000, marketCap: 68_000_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'ADA', name: 'Cardano', type: 'CRYPTO', price: 0.62, change: -0.02, changePercent: -3.12, volume: 420_000_000, marketCap: 22_000_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'XRP', name: 'Ripple', type: 'CRYPTO', price: 0.55, change: 0.01, changePercent: 1.85, volume: 1_200_000_000, marketCap: 30_000_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
]

const STOCK_ASSETS: MarketAsset[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', type: 'STOCK', price: 178.95, change: 2.15, changePercent: 1.22, volume: 62_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', type: 'STOCK', price: 142.30, change: -0.85, changePercent: -0.59, volume: 28_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'MSFT', name: 'Microsoft Corp.', type: 'STOCK', price: 415.20, change: 5.40, changePercent: 1.32, volume: 22_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', type: 'STOCK', price: 875.40, change: 18.2, changePercent: 2.12, volume: 42_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', type: 'STOCK', price: 188.70, change: 1.30, changePercent: 0.69, volume: 35_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'TSLA', name: 'Tesla Inc.', type: 'STOCK', price: 198.30, change: -4.20, changePercent: -2.07, volume: 85_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
]

const FOREX_ASSETS: MarketAsset[] = [
  { symbol: 'EUR/USD', name: 'Euro / US Dollar', type: 'FOREX', price: 1.0842, change: 0.0012, changePercent: 0.11, volume: 5_200_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'GBP/USD', name: 'British Pound / US Dollar', type: 'FOREX', price: 1.2712, change: -0.0028, changePercent: -0.22, volume: 2_800_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'USD/JPY', name: 'US Dollar / Japanese Yen', type: 'FOREX', price: 149.82, change: 0.45, changePercent: 0.30, volume: 4_100_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
  { symbol: 'USD/VND', name: 'US Dollar / Vietnamese Dong', type: 'FOREX', price: 24780, change: 15, changePercent: 0.06, volume: 450_000_000, currency: 'USD', lastUpdated: new Date().toISOString() },
]

type Tab = 'CRYPTO' | 'STOCKS' | 'FOREX' | 'WATCHLIST'

const btcChartData = generateMockCryptoData(30)

export default function MarketPage() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<Tab>('CRYPTO')
  const [search, setSearch] = useState('')
  const [watchlist, setWatchlist] = useState<string[]>(['BTC', 'ETH', 'AAPL'])
  const [selectedAsset, setSelectedAsset] = useState<MarketAsset>(CRYPTO_ASSETS[0])

  const allAssets = { CRYPTO: CRYPTO_ASSETS, STOCKS: STOCK_ASSETS, FOREX: FOREX_ASSETS }
  const watchlistAssets = [...CRYPTO_ASSETS, ...STOCK_ASSETS, ...FOREX_ASSETS].filter((a) =>
    watchlist.includes(a.symbol)
  )
  const displayAssets =
    tab === 'WATCHLIST'
      ? watchlistAssets
      : (allAssets[tab as keyof typeof allAssets] || []).filter(
          (a) =>
            !search ||
            a.symbol.toLowerCase().includes(search.toLowerCase()) ||
            a.name.toLowerCase().includes(search.toLowerCase())
        )

  const toggleWatchlist = (symbol: string) => {
    setWatchlist((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{t('market.title')}</h1>
          <p className="text-text-muted text-sm mt-1">{t('market.subtitle')}</p>
        </div>
        <Button variant="outline" size="sm" leftIcon={<RefreshCw size={14} />}>
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Asset List */}
        <div className="xl:col-span-2 space-y-4">
          {/* Tabs + Search */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex gap-1 bg-surface-2 p-1 rounded-xl border border-border">
              {(['CRYPTO', 'STOCKS', 'FOREX', 'WATCHLIST'] as Tab[]).map((t_) => (
                <button
                  key={t_}
                  onClick={() => setTab(t_)}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all',
                    tab === t_ ? 'bg-primary text-white' : 'text-text-muted hover:text-text-primary'
                  )}
                >
                  {t_ === 'WATCHLIST' ? <span className="flex items-center gap-1"><Star size={11} />{t_}</span> : t_}
                </button>
              ))}
            </div>
            <div className="flex-1">
              <Input
                placeholder={t('common.search') + ' assets...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search size={16} />}
              />
            </div>
          </div>

          {/* Assets Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {displayAssets.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-text-muted">
                {tab === 'WATCHLIST' ? t('market.noWatchlist') : 'No assets found'}
              </div>
            ) : (
              displayAssets.map((asset, i) => (
                <MarketCard
                  key={asset.symbol}
                  asset={asset}
                  isWatched={watchlist.includes(asset.symbol)}
                  onWatchlistToggle={toggleWatchlist}
                  onClick={setSelectedAsset}
                  delay={i * 0.05}
                />
              ))
            )}
          </div>
        </div>

        {/* Right: Selected Asset Detail */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
                  <span className="text-white text-sm font-bold">{selectedAsset.symbol.slice(0, 2)}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary">{selectedAsset.name}</h3>
                  <p className="text-xs text-text-muted">{selectedAsset.symbol}</p>
                </div>
              </div>
            </CardHeader>
            <AreaChart
              data={btcChartData}
              areas={[{ key: 'price', color: selectedAsset.changePercent >= 0 ? '#00d4aa' : '#ff6b6b', label: 'Price' }]}
              xKey="date"
              height={180}
              showGrid={false}
            />
          </Card>

          <Card padding="md">
            <h4 className="text-sm font-semibold text-text-primary mb-3">Market Stats</h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: '24h High', value: selectedAsset.high24h ? `$${selectedAsset.high24h.toLocaleString()}` : 'N/A', color: 'text-teal' },
                { label: '24h Low', value: selectedAsset.low24h ? `$${selectedAsset.low24h.toLocaleString()}` : 'N/A', color: 'text-accent' },
                { label: 'Volume', value: selectedAsset.volume ? `$${(selectedAsset.volume / 1e9).toFixed(2)}B` : 'N/A', color: 'text-text-primary' },
                { label: 'Mkt Cap', value: selectedAsset.marketCap ? `$${(selectedAsset.marketCap / 1e9).toFixed(1)}B` : 'N/A', color: 'text-text-primary' },
              ].map((s) => (
                <div key={s.label} className="bg-surface-2 rounded-xl p-3">
                  <p className="text-xs text-text-muted mb-1">{s.label}</p>
                  <p className={clsx('text-sm font-semibold', s.color)}>{s.value}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Watchlist quick view */}
          <Card padding="md">
            <CardTitle className="mb-3">{t('market.watchlist')}</CardTitle>
            <div className="flex flex-col gap-2">
              {watchlistAssets.slice(0, 5).map((asset) => (
                <PriceTicket key={asset.symbol} asset={asset} />
              ))}
              {watchlistAssets.length === 0 && (
                <p className="text-xs text-text-muted text-center py-4">{t('market.noWatchlist')}</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
