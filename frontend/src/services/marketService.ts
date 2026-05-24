import api from './api'
import type { MarketAsset, PriceHistory, WatchlistItem } from '../types'

export const marketService = {
  getAssets: async (type?: string): Promise<MarketAsset[]> => {
    const response = await api.get<MarketAsset[]>('/market/assets', {
      params: { type },
    })
    return response.data
  },

  getAsset: async (symbol: string): Promise<MarketAsset> => {
    const response = await api.get<MarketAsset>(`/market/assets/${symbol}`)
    return response.data
  },

  getPriceHistory: async (
    symbol: string,
    interval: string = '1d',
    range: string = '1mo'
  ): Promise<PriceHistory[]> => {
    const response = await api.get<PriceHistory[]>(`/market/assets/${symbol}/history`, {
      params: { interval, range },
    })
    return response.data
  },

  searchAssets: async (query: string): Promise<MarketAsset[]> => {
    const response = await api.get<MarketAsset[]>('/market/search', {
      params: { q: query },
    })
    return response.data
  },

  getWatchlist: async (): Promise<WatchlistItem[]> => {
    const response = await api.get<WatchlistItem[]>('/market/watchlist')
    return response.data
  },

  addToWatchlist: async (symbol: string): Promise<WatchlistItem> => {
    const response = await api.post<WatchlistItem>('/market/watchlist', { symbol })
    return response.data
  },

  removeFromWatchlist: async (id: string): Promise<void> => {
    await api.delete(`/market/watchlist/${id}`)
  },

  getTrendingAssets: async (): Promise<MarketAsset[]> => {
    const response = await api.get<MarketAsset[]>('/market/trending')
    return response.data
  },

  getMarketSummary: async (): Promise<{
    crypto: MarketAsset[]
    stocks: MarketAsset[]
    forex: MarketAsset[]
  }> => {
    const response = await api.get('/market/summary')
    return response.data
  },
}
