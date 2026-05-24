// ─── User & Auth ─────────────────────────────────────────────────────────────

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  avatarUrl?: string
  phoneNumber?: string
  currency: string
  language: string
  role: 'USER' | 'ADMIN'
  createdAt: string
  updatedAt: string
  twoFactorEnabled?: boolean
}

export interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  firstName: string
  lastName: string
  currency?: string
}

export interface AuthResponse {
  token: string
  refreshToken: string
  user: User
}

// ─── Transactions ─────────────────────────────────────────────────────────────

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER'
export type TransactionStatus = 'COMPLETED' | 'PENDING' | 'FAILED' | 'CANCELLED'

export interface Transaction {
  id: string
  userId: string
  type: TransactionType
  amount: number
  currency: string
  description: string
  category: Category
  status: TransactionStatus
  date: string
  merchant?: string
  notes?: string
  tags?: string[]
  attachmentUrl?: string
  createdAt: string
  updatedAt: string
}

export interface TransactionFilter {
  type?: TransactionType
  categoryId?: string
  startDate?: string
  endDate?: string
  minAmount?: number
  maxAmount?: number
  status?: TransactionStatus
  search?: string
  page?: number
  size?: number
  sort?: string
}

export interface TransactionSummary {
  totalIncome: number
  totalExpense: number
  netBalance: number
  transactionCount: number
  period: string
}

export interface CreateTransactionRequest {
  type: TransactionType
  amount: number
  currency: string
  description: string
  categoryId: string
  date: string
  merchant?: string
  notes?: string
  tags?: string[]
}

// ─── Categories ──────────────────────────────────────────────────────────────

export interface Category {
  id: string
  name: string
  icon: string
  color: string
  type: TransactionType
  parentId?: string
  isDefault: boolean
}

// ─── Budgets ─────────────────────────────────────────────────────────────────

export interface Budget {
  id: string
  userId: string
  categoryId: string
  category: Category
  name: string
  amount: number
  spent: number
  currency: string
  period: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY'
  startDate: string
  endDate: string
  alertThreshold: number
  isActive: boolean
  createdAt: string
}

export interface BudgetProgress {
  budget: Budget
  spentAmount: number
  remainingAmount: number
  percentageUsed: number
  isOverBudget: boolean
  daysRemaining: number
}

// ─── Savings ─────────────────────────────────────────────────────────────────

export type SavingsGoalStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'PAUSED'

export interface SavingsGoal {
  id: string
  userId: string
  name: string
  description?: string
  targetAmount: number
  currentAmount: number
  currency: string
  targetDate: string
  status: SavingsGoalStatus
  icon?: string
  color?: string
  autoContribution?: number
  autoContributionFrequency?: string
  createdAt: string
  updatedAt: string
}

export interface SavingsContribution {
  id: string
  goalId: string
  amount: number
  date: string
  notes?: string
}

// ─── Market Data ─────────────────────────────────────────────────────────────

export type AssetType = 'STOCK' | 'CRYPTO' | 'FOREX' | 'COMMODITY' | 'INDEX'

export interface MarketAsset {
  symbol: string
  name: string
  type: AssetType
  price: number
  change: number
  changePercent: number
  volume: number
  marketCap?: number
  high24h?: number
  low24h?: number
  currency: string
  logoUrl?: string
  lastUpdated: string
}

export interface PriceHistory {
  timestamp: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface WatchlistItem {
  id: string
  userId: string
  symbol: string
  asset: MarketAsset
  addedAt: string
}

// ─── Notifications ────────────────────────────────────────────────────────────

export type NotificationType =
  | 'BUDGET_ALERT'
  | 'TRANSACTION'
  | 'SAVINGS_MILESTONE'
  | 'PRICE_ALERT'
  | 'AI_INSIGHT'
  | 'SYSTEM'

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  isRead: boolean
  data?: Record<string, unknown>
  createdAt: string
}

// ─── AI ──────────────────────────────────────────────────────────────────────

export interface AIInsight {
  id: string
  type: 'SPENDING_PATTERN' | 'SAVING_TIP' | 'BUDGET_RECOMMENDATION' | 'INVESTMENT_IDEA'
  title: string
  description: string
  impact: 'LOW' | 'MEDIUM' | 'HIGH'
  category?: string
  suggestedAction?: string
  potentialSavings?: number
  createdAt: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface AIResponse {
  message: string
  insights?: AIInsight[]
  chartData?: unknown
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export interface SpendingByCategory {
  category: string
  amount: number
  percentage: number
  color: string
  icon: string
  change: number
}

export interface MonthlyTrend {
  month: string
  income: number
  expense: number
  net: number
}

export interface AnalyticsSummary {
  period: string
  totalIncome: number
  totalExpense: number
  netSavings: number
  savingsRate: number
  topCategories: SpendingByCategory[]
  monthlyTrends: MonthlyTrend[]
  avgDailySpend: number
  forecastedMonthlySpend: number
}

// ─── API Responses ───────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T
  message?: string
  status: number
}

export interface PaginatedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
}

export interface ApiError {
  message: string
  status: number
  errors?: Record<string, string>
}

// ─── UI State ────────────────────────────────────────────────────────────────

export interface AppState {
  sidebarOpen: boolean
  theme: 'dark' | 'light'
  currency: string
  language: string
  notifications: Notification[]
  unreadCount: number
}
