import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { transactionService } from '../services/transactionService'
import type {
  Transaction,
  TransactionFilter,
  CreateTransactionRequest,
  TransactionSummary,
  SpendingByCategory,
  MonthlyTrend,
  Category,
  PaginatedResponse,
} from '../types'

export function useTransactions(initialFilters?: TransactionFilter) {
  const [transactions, setTransactions] = useState<PaginatedResponse<Transaction> | null>(null)
  const [summary, setSummary] = useState<TransactionSummary | null>(null)
  const [spendingByCategory, setSpendingByCategory] = useState<SpendingByCategory[]>([])
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrend[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filters, setFilters] = useState<TransactionFilter>(initialFilters || { page: 0, size: 20 })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await transactionService.getTransactions(filters)
      setTransactions(data)
    } catch {
      setError('Failed to load transactions')
    } finally {
      setIsLoading(false)
    }
  }, [filters])

  const fetchSummary = useCallback(async (period?: string) => {
    try {
      const data = await transactionService.getSummary(period)
      setSummary(data)
    } catch {
      console.error('Failed to load summary')
    }
  }, [])

  const fetchSpendingByCategory = useCallback(async (startDate?: string, endDate?: string) => {
    try {
      const data = await transactionService.getSpendingByCategory(startDate, endDate)
      setSpendingByCategory(data)
    } catch {
      console.error('Failed to load spending by category')
    }
  }, [])

  const fetchMonthlyTrends = useCallback(async (months?: number) => {
    try {
      const data = await transactionService.getMonthlyTrends(months)
      setMonthlyTrends(data)
    } catch {
      console.error('Failed to load monthly trends')
    }
  }, [])

  const fetchCategories = useCallback(async () => {
    try {
      const data = await transactionService.getCategories()
      setCategories(data)
    } catch {
      console.error('Failed to load categories')
    }
  }, [])

  const createTransaction = useCallback(async (data: CreateTransactionRequest) => {
    try {
      const newTransaction = await transactionService.createTransaction(data)
      toast.success('Transaction added successfully')
      await fetchTransactions()
      await fetchSummary()
      return newTransaction
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      toast.error(err?.response?.data?.message || 'Failed to create transaction')
      throw error
    }
  }, [fetchTransactions, fetchSummary])

  const updateTransaction = useCallback(
    async (id: string, data: Partial<CreateTransactionRequest>) => {
      try {
        const updated = await transactionService.updateTransaction(id, data)
        toast.success('Transaction updated successfully')
        await fetchTransactions()
        return updated
      } catch (error: unknown) {
        const err = error as { response?: { data?: { message?: string } } }
        toast.error(err?.response?.data?.message || 'Failed to update transaction')
        throw error
      }
    },
    [fetchTransactions]
  )

  const deleteTransaction = useCallback(async (id: string) => {
    try {
      await transactionService.deleteTransaction(id)
      toast.success('Transaction deleted')
      await fetchTransactions()
      await fetchSummary()
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      toast.error(err?.response?.data?.message || 'Failed to delete transaction')
      throw error
    }
  }, [fetchTransactions, fetchSummary])

  const updateFilters = useCallback((newFilters: Partial<TransactionFilter>) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: 0 }))
  }, [])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  return {
    transactions,
    summary,
    spendingByCategory,
    monthlyTrends,
    categories,
    filters,
    isLoading,
    error,
    fetchTransactions,
    fetchSummary,
    fetchSpendingByCategory,
    fetchMonthlyTrends,
    fetchCategories,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    updateFilters,
    setFilters,
  }
}
