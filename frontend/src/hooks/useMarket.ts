import { useState, useEffect, useCallback } from 'react'
import { marketService } from '../services/marketService'
import type { MarketAsset, WatchlistItem, PriceHistory } from '../types'
import toast from 'react-hot-toast'

export function useMarket() {
  const [assets, setAssets] = useState<MarketAsset[]>([])
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([])
  const [trending, setTrending] = useState<MarketAsset[]>([])
  const [selectedAsset, setSelectedAsset] = useState<MarketAsset | null>(null)
  const [priceHistory, setPriceHistory] = useState<PriceHistory[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'CRYPTO' | 'STOCK' | 'FOREX'>('CRYPTO')

  const fetchAssets = useCallback(async (type?: string) => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await marketService.getAssets(type)
      setAssets(data)
    } catch {
      setError('Failed to load market data')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchWatchlist = useCallback(async () => {
    try {
      const data = await marketService.getWatchlist()
      setWatchlist(data)
    } catch {
      console.error('Failed to load watchlist')
    }
  }, [])

  const fetchTrending = useCallback(async () => {
    try {
      const data = await marketService.getTrendingAssets()
      setTrending(data)
    } catch {
      console.error('Failed to load trending assets')
    }
  }, [])

  const fetchPriceHistory = useCallback(
    async (symbol: string, interval = '1d', range = '1mo') => {
      try {
        const data = await marketService.getPriceHistory(symbol, interval, range)
        setPriceHistory(data)
      } catch {
        console.error('Failed to load price history')
      }
    },
    []
  )

  const addToWatchlist = useCallback(async (symbol: string) => {
    try {
      const item = await marketService.addToWatchlist(symbol)
      setWatchlist((prev) => [...prev, item])
      toast.success(`${symbol} added to watchlist`)
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      toast.error(err?.response?.data?.message || 'Failed to add to watchlist')
    }
  }, [])

  const removeFromWatchlist = useCallback(async (id: string, symbol: string) => {
    try {
      await marketService.removeFromWatchlist(id)
      setWatchlist((prev) => prev.filter((item) => item.id !== id))
      toast.success(`${symbol} removed from watchlist`)
    } catch {
      toast.error('Failed to remove from watchlist')
    }
  }, [])

  const searchAssets = useCallback(async (query: string): Promise<MarketAsset[]> => {
    try {
      return await marketService.searchAssets(query)
    } catch {
      return []
    }
  }, [])

  useEffect(() => {
    fetchAssets(activeTab)
  }, [activeTab, fetchAssets])

  useEffect(() => {
    fetchWatchlist()
    fetchTrending()
  }, [fetchWatchlist, fetchTrending])

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchAssets(activeTab)
    }, 30000)
    return () => clearInterval(interval)
  }, [activeTab, fetchAssets])

  return {
    assets,
    watchlist,
    trending,
    selectedAsset,
    priceHistory,
    isLoading,
    error,
    activeTab,
    setActiveTab,
    setSelectedAsset,
    fetchAssets,
    fetchWatchlist,
    fetchTrending,
    fetchPriceHistory,
    addToWatchlist,
    removeFromWatchlist,
    searchAssets,
  }
}
