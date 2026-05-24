import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { validateEmail, validatePassword } from '../../utils/validators'

export default function LoginPage() {
  const { t } = useTranslation()
  const { login, isLoading } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    const emailResult = validateEmail(form.email)
    if (!emailResult.valid) newErrors.email = emailResult.message!
    const passResult = validatePassword(form.password)
    if (!passResult.valid) newErrors.password = passResult.message!
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    try {
      await login({ email: form.email, password: form.password })
    } catch {
      // handled in hook
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">
          {t('auth.welcomeBack')} 👋
        </h2>
        <p className="text-text-secondary">{t('auth.loginSubtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label={t('auth.email')}
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          error={errors.email}
          leftIcon={<Mail size={16} />}
          autoComplete="email"
          autoFocus
        />

        <Input
          label={t('auth.password')}
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          error={errors.password}
          leftIcon={<Lock size={16} />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-text-muted hover:text-text-primary transition-colors"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
          autoComplete="current-password"
        />

        <div className="flex items-center justify-end">
          <Link
            to="/forgot-password"
            className="text-sm text-primary hover:text-primary-light transition-colors"
          >
            {t('auth.forgotPassword')}
          </Link>
        </div>

        <Button
          type="submit"
          fullWidth
          isLoading={isLoading}
          rightIcon={<ArrowRight size={16} />}
          className="mt-2"
        >
          {t('auth.signIn')}
        </Button>

        <p className="text-center text-sm text-text-secondary">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-primary hover:text-primary-light font-medium transition-colors">
            {t('auth.signUp')}
          </Link>
        </p>
      </form>

      {/* Demo credentials hint */}
      <div className="mt-6 p-3 bg-primary/5 border border-primary/10 rounded-xl">
        <p className="text-xs text-text-muted text-center">
          Demo: <span className="text-primary font-mono">demo@finmanager.app</span> / <span className="text-primary font-mono">demo1234</span>
        </p>
      </div>
    </div>
  )
}
