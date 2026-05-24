// ─── API ─────────────────────────────────────────────────────────────────────

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

// ─── Currency ─────────────────────────────────────────────────────────────────

export const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'VND', symbol: '₫', name: 'Vietnamese Dong' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
]

// ─── Colors ───────────────────────────────────────────────────────────────────

export const CHART_COLORS = [
  '#6c63ff', // primary purple
  '#00d4aa', // teal
  '#ff6b6b', // accent red
  '#ffd93d', // yellow
  '#4ecdc4', // cyan
  '#ff8b94', // pink
  '#45b7d1', // sky blue
  '#96ceb4', // sage
  '#dda0dd', // plum
  '#f4a261', // orange
]

export const CATEGORY_COLORS: Record<string, string> = {
  food: '#ff6b6b',
  transport: '#45b7d1',
  shopping: '#ffd93d',
  entertainment: '#6c63ff',
  health: '#00d4aa',
  utilities: '#4ecdc4',
  housing: '#f4a261',
  education: '#96ceb4',
  travel: '#dda0dd',
  income: '#00d4aa',
  savings: '#6c63ff',
  investment: '#45b7d1',
  other: '#a0aec0',
}

// ─── Transaction Categories ───────────────────────────────────────────────────

export const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Food & Dining', icon: '🍔', color: '#ff6b6b', type: 'EXPENSE' },
  { id: 'transport', name: 'Transport', icon: '🚗', color: '#45b7d1', type: 'EXPENSE' },
  { id: 'shopping', name: 'Shopping', icon: '🛒', color: '#ffd93d', type: 'EXPENSE' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎮', color: '#6c63ff', type: 'EXPENSE' },
  { id: 'health', name: 'Health', icon: '💊', color: '#00d4aa', type: 'EXPENSE' },
  { id: 'utilities', name: 'Utilities', icon: '💡', color: '#4ecdc4', type: 'EXPENSE' },
  { id: 'housing', name: 'Housing', icon: '🏠', color: '#f4a261', type: 'EXPENSE' },
  { id: 'education', name: 'Education', icon: '📚', color: '#96ceb4', type: 'EXPENSE' },
  { id: 'travel', name: 'Travel', icon: '✈️', color: '#dda0dd', type: 'EXPENSE' },
  { id: 'salary', name: 'Salary', icon: '💰', color: '#00d4aa', type: 'INCOME' },
  { id: 'freelance', name: 'Freelance', icon: '💻', color: '#6c63ff', type: 'INCOME' },
  { id: 'investment', name: 'Investment', icon: '📈', color: '#45b7d1', type: 'INCOME' },
  { id: 'other', name: 'Other', icon: '📝', color: '#a0aec0', type: 'EXPENSE' },
]

// ─── Pagination ───────────────────────────────────────────────────────────────

export const DEFAULT_PAGE_SIZE = 20

// ─── Date Ranges ──────────────────────────────────────────────────────────────

export const DATE_RANGE_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 3 months' },
  { value: '180d', label: 'Last 6 months' },
  { value: '365d', label: 'Last year' },
  { value: 'custom', label: 'Custom range' },
]

// ─── Budget Periods ───────────────────────────────────────────────────────────

export const BUDGET_PERIODS = [
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'QUARTERLY', label: 'Quarterly' },
  { value: 'YEARLY', label: 'Yearly' },
]

// ─── Market Assets ────────────────────────────────────────────────────────────

export const CRYPTO_SYMBOLS = ['BTC', 'ETH', 'BNB', 'SOL', 'ADA', 'XRP', 'DOGE', 'DOT']
export const STOCK_SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX']
export const FOREX_PAIRS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/VND', 'AUD/USD', 'USD/CHF']

// ─── Mock Data for Demo ───────────────────────────────────────────────────────

export const MOCK_BALANCE = 125430.5
export const MOCK_MONTHLY_INCOME = 8500
export const MOCK_MONTHLY_EXPENSE = 4230
export const MOCK_NET_SAVINGS = MOCK_MONTHLY_INCOME - MOCK_MONTHLY_EXPENSE
