import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Send, Bot, User, Sparkles, TrendingUp, Target, Lightbulb, BarChart3 } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import Card, { CardHeader, CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import AIInsightCard from '../components/dashboard/AIInsightCard'
import type { ChatMessage, AIInsight } from '../types'
import { formatRelativeTime } from '../utils/formatters'
import clsx from 'clsx'

const QUICK_PROMPTS = [
  { icon: BarChart3, text: 'Analyze my spending patterns', color: '#6c63ff' },
  { icon: Target, text: 'How can I save more this month?', color: '#00d4aa' },
  { icon: TrendingUp, text: 'Investment tips for beginners', color: '#ffd93d' },
  { icon: Lightbulb, text: 'Create a budget plan for me', color: '#ff6b6b' },
]

const MOCK_INSIGHTS: AIInsight[] = [
  {
    id: '1',
    type: 'SPENDING_PATTERN',
    title: 'High dining expenses detected',
    description: 'You spent 23% more on dining this month compared to your average. Consider meal prepping to cut costs.',
    impact: 'MEDIUM',
    potentialSavings: 85,
    suggestedAction: 'Meal prep on Sundays to save $80+/month',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    type: 'BUDGET_RECOMMENDATION',
    title: 'Optimize your budget allocation',
    description: 'Based on the 50/30/20 rule, you should allocate $2,550 to needs, $1,530 to wants, and $1,020 to savings.',
    impact: 'HIGH',
    suggestedAction: 'Review and rebalance budget categories',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    type: 'SAVING_TIP',
    title: 'Subscription audit recommended',
    description: 'You have 8 active subscriptions totaling $147/month. Review and cancel unused ones.',
    impact: 'LOW',
    potentialSavings: 60,
    suggestedAction: 'Cancel 2-3 unused subscriptions',
    createdAt: new Date().toISOString(),
  },
]

const INITIAL_MESSAGE: ChatMessage = {
  id: '0',
  role: 'assistant',
  content: "Hi! I'm your AI financial assistant powered by advanced analytics. I can help you understand your spending patterns, create budgets, set savings goals, and provide personalized financial advice. What would you like to know?",
  timestamp: new Date().toISOString(),
}

const MOCK_RESPONSES: Record<string, string> = {
  default: "Based on your financial data, I can see that your spending is within a healthy range. Your savings rate of 42% is excellent—well above the recommended 20%. Would you like me to provide more detailed analysis on any specific area?",
  spending: "Looking at your spending patterns over the last 3 months:\n\n• **Food & Dining**: $340/month (↑23% vs avg)\n• **Transport**: $185/month (on track)\n• **Entertainment**: $210/month (↑40% over budget)\n• **Shopping**: $285/month (near budget)\n\nI recommend focusing on reducing dining and entertainment expenses. Small changes like cooking at home twice a week could save you $80-100/month.",
  save: "Here are personalized saving strategies based on your profile:\n\n1. **Emergency Fund**: You're at 57% of your 6-month goal. Contribute $500/month to reach it by August.\n\n2. **Automate savings**: Set up automatic transfers of $200 on payday.\n\n3. **Cancel unused subscriptions**: Potential $60/month savings.\n\n4. **Meal prep**: Could save $80/month on dining out.\n\nTotal potential monthly savings: **$340+**",
  invest: "For beginners, I recommend a simple, low-cost strategy:\n\n1. **Emergency fund first**: 3-6 months expenses (you're on track!)\n\n2. **401(k) with employer match**: Always max out free money first\n\n3. **Index funds**: Low-cost ETFs like VTI or SPY for broad market exposure\n\n4. **Start small**: Even $100/month invested consistently grows significantly over time\n\n*Remember: This is educational, not financial advice. Consult a licensed advisor for personalized guidance.*",
  budget: "Based on your income of $8,500/month, here's my recommended budget:\n\n**50% Needs - $4,250**\n• Housing: $1,800\n• Food: $500\n• Transport: $250\n• Utilities: $200\n• Insurance: $300\n• Other needs: $1,200\n\n**30% Wants - $2,550**\n• Entertainment: $200\n• Dining out: $300\n• Shopping: $300\n• Other wants: $1,750\n\n**20% Savings - $1,700**\n• Emergency fund: $500\n• Investments: $700\n• Vacation fund: $300\n• Other savings: $200",
}

function getResponse(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('spend') || lower.includes('pattern')) return MOCK_RESPONSES.spending
  if (lower.includes('save') || lower.includes('saving')) return MOCK_RESPONSES.save
  if (lower.includes('invest')) return MOCK_RESPONSES.invest
  if (lower.includes('budget')) return MOCK_RESPONSES.budget
  return MOCK_RESPONSES.default
}

export default function AIAssistantPage() {
  const { t } = useTranslation()
  const { currency } = useAppStore()
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  const sendMessage = async (text?: string) => {
    const content = text || input.trim()
    if (!content) return

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    // Simulate AI response
    await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1000))

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: getResponse(content),
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, aiMsg])
    setIsTyping(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">{t('ai.title')}</h1>
        <p className="text-text-muted text-sm mt-1">{t('ai.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chat */}
        <div className="xl:col-span-2 flex flex-col h-[calc(100vh-16rem)]">
          <Card padding="none" className="flex flex-col h-full">
            {/* Chat Header */}
            <div className="flex items-center gap-3 p-4 border-b border-border/50">
              <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center">
                <Bot size={18} className="text-white" />
              </div>
              <div>
                <p className="font-semibold text-text-primary text-sm">FinManager AI</p>
                <p className="text-xs text-teal flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-teal rounded-full animate-pulse" />
                  Online
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={clsx('flex gap-3', msg.role === 'user' && 'flex-row-reverse')}
                >
                  <div
                    className={clsx(
                      'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5',
                      msg.role === 'assistant'
                        ? 'bg-gradient-primary'
                        : 'bg-surface-2 border border-border'
                    )}
                  >
                    {msg.role === 'assistant' ? (
                      <Bot size={14} className="text-white" />
                    ) : (
                      <User size={14} className="text-text-secondary" />
                    )}
                  </div>

                  <div className={clsx('flex flex-col max-w-[80%]', msg.role === 'user' && 'items-end')}>
                    <div
                      className={clsx(
                        'px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap',
                        msg.role === 'assistant'
                          ? 'bg-surface-2 text-text-primary rounded-tl-sm'
                          : 'bg-gradient-primary text-white rounded-tr-sm'
                      )}
                    >
                      {msg.content}
                    </div>
                    <span className="text-xs text-text-muted mt-1 px-1">
                      {formatRelativeTime(msg.timestamp)}
                    </span>
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              <AnimatePresence>
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex gap-3"
                  >
                    <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center shrink-0">
                      <Bot size={14} className="text-white" />
                    </div>
                    <div className="bg-surface-2 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          animate={{ y: [-2, 2, -2] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                          className="w-1.5 h-1.5 bg-text-muted rounded-full"
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            {messages.length === 1 && (
              <div className="px-4 pb-3 grid grid-cols-2 gap-2">
                {QUICK_PROMPTS.map(({ icon: Icon, text, color }) => (
                  <button
                    key={text}
                    onClick={() => sendMessage(text)}
                    className="flex items-center gap-2 p-2.5 bg-surface-2 border border-border rounded-xl
                      text-xs text-text-secondary hover:text-text-primary hover:border-primary/30 transition-all text-left"
                  >
                    <Icon size={14} style={{ color }} className="shrink-0" />
                    {text}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-4 border-t border-border/50">
              <div className="flex items-end gap-2 bg-surface-2 border border-border rounded-xl p-3 focus-within:border-primary/50 transition-colors">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t('ai.placeholder')}
                  rows={1}
                  className="flex-1 bg-transparent text-sm text-text-primary placeholder-text-muted focus:outline-none resize-none"
                  style={{ maxHeight: '120px' }}
                />
                <Button
                  size="icon"
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isTyping}
                  className="shrink-0"
                >
                  <Send size={16} />
                </Button>
              </div>
              <p className="text-xs text-text-muted mt-2 text-center">
                AI insights are for educational purposes only. Not financial advice.
              </p>
            </div>
          </Card>
        </div>

        {/* Insights Panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>
                <span className="flex items-center gap-2">
                  <Sparkles size={16} className="text-primary" />
                  {t('ai.insights')}
                </span>
              </CardTitle>
            </CardHeader>
            <div className="flex flex-col gap-3">
              {MOCK_INSIGHTS.map((insight, i) => (
                <AIInsightCard
                  key={insight.id}
                  insight={insight}
                  delay={i * 0.1}
                  currency={currency}
                />
              ))}
            </div>
          </Card>

          <Card padding="md">
            <h4 className="text-sm font-semibold text-text-primary mb-3">Financial Score</h4>
            <div className="relative flex items-center justify-center mb-3">
              <svg viewBox="0 0 120 80" className="w-40">
                <path d="M 10 70 A 55 55 0 0 1 110 70" fill="none" stroke="#2d3748" strokeWidth="10" strokeLinecap="round" />
                <path d="M 10 70 A 55 55 0 0 1 110 70" fill="none" stroke="#6c63ff" strokeWidth="10" strokeLinecap="round"
                  strokeDasharray="172" strokeDashoffset="43" />
                <text x="60" y="65" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">78</text>
              </svg>
            </div>
            <p className="text-xs text-text-muted text-center mb-3">Your financial health score</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Savings', score: 85, color: '#00d4aa' },
                { label: 'Budget', score: 72, color: '#6c63ff' },
                { label: 'Debt', score: 90, color: '#00d4aa' },
                { label: 'Goals', score: 65, color: '#ffd93d' },
              ].map((s) => (
                <div key={s.label} className="bg-surface-2 rounded-xl p-2.5">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-text-muted">{s.label}</span>
                    <span className="font-medium" style={{ color: s.color }}>{s.score}</span>
                  </div>
                  <div className="h-1.5 bg-surface rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${s.score}%`, backgroundColor: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
