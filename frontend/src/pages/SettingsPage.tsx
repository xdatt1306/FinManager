import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Globe, DollarSign, Bell, Shield, Palette, Trash2, Download } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import Card, { CardHeader, CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Select from '../components/ui/Select'
import toast from 'react-hot-toast'
import { CURRENCIES } from '../utils/constants'
import clsx from 'clsx'

const NOTIFICATION_SETTINGS = [
  { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive account updates via email' },
  { key: 'pushNotifications', label: 'Push Notifications', desc: 'Browser push notifications' },
  { key: 'budgetAlerts', label: 'Budget Alerts', desc: 'Alert when approaching budget limits' },
  { key: 'transactionAlerts', label: 'Transaction Alerts', desc: 'Notify on new transactions' },
  { key: 'marketAlerts', label: 'Market Alerts', desc: 'Price movement alerts for watchlist' },
  { key: 'aiInsights', label: 'AI Insights', desc: 'Weekly AI-powered financial insights' },
]

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={clsx(
        'relative w-11 h-6 rounded-full transition-all duration-200 shrink-0',
        checked ? 'bg-primary' : 'bg-surface-2 border border-border'
      )}
    >
      <motion.div
        animate={{ x: checked ? 20 : 2 }}
        transition={{ duration: 0.2 }}
        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
      />
    </button>
  )
}

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const { currency, language, setCurrency, setLanguage } = useAppStore()
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    budgetAlerts: true,
    transactionAlerts: false,
    marketAlerts: true,
    aiInsights: true,
  })

  const handleSave = () => {
    toast.success(t('settings.savedSuccessfully'))
  }

  const handleCurrencyChange = (value: string) => {
    setCurrency(value)
    toast.success(`Default currency set to ${value}`)
  }

  const handleLanguageChange = (value: string) => {
    setLanguage(value)
    i18n.changeLanguage(value)
    toast.success('Language updated')
  }

  const toggleNotification = (key: string, value: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">{t('settings.title')}</h1>
        <p className="text-text-muted text-sm mt-1">{t('settings.subtitle')}</p>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle>
            <span className="flex items-center gap-2">
              <Globe size={16} className="text-primary" />
              {t('settings.general')}
            </span>
          </CardTitle>
        </CardHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label={t('settings.currency')}
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value)}
            options={CURRENCIES.map((c) => ({ value: c.code, label: `${c.symbol} ${c.code} — ${c.name}` }))}
          />
          <Select
            label={t('settings.language')}
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            options={[
              { value: 'en', label: '🇺🇸 English' },
              { value: 'vi', label: '🇻🇳 Tiếng Việt' },
            ]}
          />
        </div>
      </Card>

      {/* Theme */}
      <Card>
        <CardHeader>
          <CardTitle>
            <span className="flex items-center gap-2">
              <Palette size={16} className="text-primary" />
              {t('settings.theme')}
            </span>
          </CardTitle>
        </CardHeader>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'dark', label: t('settings.darkMode'), preview: 'bg-gray-900', active: true },
            { id: 'light', label: t('settings.lightMode'), preview: 'bg-gray-100', active: false },
          ].map((theme) => (
            <button
              key={theme.id}
              className={clsx(
                'relative p-4 rounded-xl border-2 transition-all text-left',
                theme.active
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-surface-2 opacity-50 cursor-not-allowed'
              )}
            >
              <div className={clsx('w-full h-16 rounded-lg mb-3', theme.preview)}>
                <div className={clsx('h-2 w-1/2 rounded mt-2 mx-2', theme.active ? 'bg-primary/40' : 'bg-gray-400/40')} />
                <div className={clsx('h-2 w-3/4 rounded mt-1 mx-2', theme.active ? 'bg-white/10' : 'bg-gray-500/20')} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-primary">{theme.label}</span>
                {theme.active && (
                  <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full" />
                  </div>
                )}
              </div>
              {!theme.active && (
                <p className="text-xs text-text-muted mt-1">Coming soon</p>
              )}
            </button>
          ))}
        </div>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>
            <span className="flex items-center gap-2">
              <Bell size={16} className="text-primary" />
              {t('settings.notifications')}
            </span>
          </CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-1">
          {NOTIFICATION_SETTINGS.map((setting, i) => (
            <div
              key={setting.key}
              className={clsx(
                'flex items-center justify-between p-3 rounded-xl hover:bg-white/3 transition-colors',
                i < NOTIFICATION_SETTINGS.length - 1 && 'border-b border-border/30'
              )}
            >
              <div>
                <p className="text-sm font-medium text-text-primary">{setting.label}</p>
                <p className="text-xs text-text-muted">{setting.desc}</p>
              </div>
              <Toggle
                checked={notifications[setting.key as keyof typeof notifications]}
                onChange={(val) => toggleNotification(setting.key, val)}
              />
            </div>
          ))}
        </div>
      </Card>

      {/* Privacy & Data */}
      <Card>
        <CardHeader>
          <CardTitle>
            <span className="flex items-center gap-2">
              <Shield size={16} className="text-primary" />
              {t('settings.privacy')}
            </span>
          </CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between p-3 bg-surface-2 rounded-xl">
            <div>
              <p className="text-sm font-medium text-text-primary">Export Your Data</p>
              <p className="text-xs text-text-muted">Download all your financial data as CSV</p>
            </div>
            <Button variant="outline" size="sm" leftIcon={<Download size={14} />}>
              Export
            </Button>
          </div>

          <div className="flex items-center justify-between p-3 bg-accent/5 border border-accent/20 rounded-xl">
            <div>
              <p className="text-sm font-medium text-accent">Delete Account</p>
              <p className="text-xs text-text-muted">Permanently delete your account and all data</p>
            </div>
            <Button variant="danger" size="sm" leftIcon={<Trash2 size={14} />}>
              Delete
            </Button>
          </div>
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg">
          Save Settings
        </Button>
      </div>
    </motion.div>
  )
}
