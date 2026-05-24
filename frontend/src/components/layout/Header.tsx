import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Search, Globe } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import NotificationBell from '../notifications/NotificationBell'
import Avatar from '../ui/Avatar'
import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'vi', label: 'Tiếng Việt', flag: '🇻🇳' },
]

export default function Header({ title }: { title?: string }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { language, setLanguage } = useAppStore()
  const [searchOpen, setSearchOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [search, setSearch] = useState('')

  const changeLanguage = (code: string) => {
    i18n.changeLanguage(code)
    setLanguage(code)
    setLangOpen(false)
  }

  const hour = new Date().getHours()
  const greeting =
    hour < 12
      ? t('dashboard.goodMorning')
      : hour < 17
      ? t('dashboard.goodAfternoon')
      : t('dashboard.goodEvening')

  return (
    <header className="h-16 bg-surface/80 backdrop-blur-xl border-b border-border/50 flex items-center px-6 gap-4 shrink-0">
      {/* Title / Greeting */}
      <div className="flex-1 min-w-0">
        {title ? (
          <h1 className="text-lg font-semibold text-text-primary">{title}</h1>
        ) : (
          <div>
            <p className="text-sm text-text-muted">{greeting},</p>
            <p className="text-base font-semibold text-text-primary leading-tight">
              {user?.firstName} {user?.lastName}
            </p>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        {searchOpen ? (
          <div className="flex items-center gap-2 bg-surface-2 border border-border rounded-xl px-3 py-2 w-64">
            <Search size={16} className="text-text-muted shrink-0" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onBlur={() => {
                setSearchOpen(false)
                setSearch('')
              }}
              placeholder={t('common.search')}
              className="bg-transparent text-sm text-text-primary placeholder-text-muted focus:outline-none flex-1"
            />
          </div>
        ) : (
          <button
            onClick={() => setSearchOpen(true)}
            className="w-9 h-9 rounded-xl bg-surface-2 border border-border flex items-center justify-center
              text-text-muted hover:text-primary hover:border-primary/50 transition-all duration-200"
          >
            <Search size={16} />
          </button>
        )}
      </div>

      {/* Language Selector */}
      <div className="relative">
        <button
          onClick={() => setLangOpen(!langOpen)}
          className="w-9 h-9 rounded-xl bg-surface-2 border border-border flex items-center justify-center
            text-text-muted hover:text-primary hover:border-primary/50 transition-all duration-200"
        >
          <Globe size={16} />
        </button>
        {langOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setLangOpen(false)} />
            <div className="absolute right-0 top-11 z-20 bg-surface border border-border rounded-xl shadow-card overflow-hidden w-40">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => changeLanguage(lang.code)}
                  className={clsx(
                    'w-full flex items-center gap-2 px-3 py-2.5 text-sm transition-colors',
                    language === lang.code
                      ? 'bg-primary/15 text-primary'
                      : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                  )}
                >
                  <span>{lang.flag}</span>
                  <span>{lang.label}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Notifications */}
      <NotificationBell />

      {/* Avatar */}
      <button onClick={() => navigate('/profile')}>
        <Avatar
          src={user?.avatarUrl}
          name={`${user?.firstName} ${user?.lastName}`}
          size="sm"
          online
        />
      </button>
    </header>
  )
}
