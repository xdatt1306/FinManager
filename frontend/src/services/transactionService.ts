import api from './api'
import type {
  Transaction,
  TransactionFilter,
  CreateTransactionRequest,
  TransactionSummary,
  PaginatedResponse,
  SpendingByCategory,
  MonthlyTrend,
  Category,
} from '../types'

export const transactionService = {
  getTransactions: async (
    filters?: TransactionFilter
  ): Promise<PaginatedResponse<Transaction>> => {
    const response = await api.get<PaginatedResponse<Transaction>>('/transactions', {
      params: filters,
    })
    return response.data
  },

  getTransaction: async (id: string): Promise<Transaction> => {
    const response = await api.get<Transaction>(`/transactions/${id}`)
    return response.data
  },

  createTransaction: async (data: CreateTransactionRequest): Promise<Transaction> => {
    const response = await api.post<Transaction>('/transactions', data)
    return response.data
  },

  updateTransaction: async (
    id: string,
    data: Partial<CreateTransactionRequest>
  ): Promise<Transaction> => {
    const response = await api.put<Transaction>(`/transactions/${id}`, data)
    return response.data
  },

  deleteTransaction: async (id: string): Promise<void> => {
    await api.delete(`/transactions/${id}`)
  },

  getSummary: async (period?: string): Promise<TransactionSummary> => {
    const response = await api.get<TransactionSummary>('/transactions/summary', {
      params: { period },
    })
    return response.data
  },

  getSpendingByCategory: async (
    startDate?: string,
    endDate?: string
  ): Promise<SpendingByCategory[]> => {
    const response = await api.get<SpendingByCategory[]>('/transactions/spending-by-category', {
      params: { startDate, endDate },
    })
    return response.data
  },

  getMonthlyTrends: async (months?: number): Promise<MonthlyTrend[]> => {
    const response = await api.get<MonthlyTrend[]>('/transactions/monthly-trends', {
      params: { months },
    })
    return response.data
  },

  getCategories: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/categories')
    return response.data
  },

  importTransactions: async (file: File): Promise<{ imported: number; errors: number }> => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post<{ imported: number; errors: number }>(
      '/transactions/import',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    return response.data
  },

  exportTransactions: async (filters?: TransactionFilter): Promise<Blob> => {
    const response = await api.get('/transactions/export', {
      params: filters,
      responseType: 'blob',
    })
    return response.data
  },
}
