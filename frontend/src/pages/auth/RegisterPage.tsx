import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, Mail, Lock, User, ArrowRight } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  validateRequired,
  getPasswordStrength,
} from '../../utils/validators'
import clsx from 'clsx'

export default function RegisterPage() {
  const { t } = useTranslation()
  const { register, isLoading } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const strength = getPasswordStrength(form.password)

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    const fn = validateRequired(form.firstName, 'First name')
    if (!fn.valid) newErrors.firstName = fn.message!
    const ln = validateRequired(form.lastName, 'Last name')
    if (!ln.valid) newErrors.lastName = ln.message!
    const em = validateEmail(form.email)
    if (!em.valid) newErrors.email = em.message!
    const pw = validatePassword(form.password)
    if (!pw.valid) newErrors.password = pw.message!
    const cp = validateConfirmPassword(form.password, form.confirmPassword)
    if (!cp.valid) newErrors.confirmPassword = cp.message!
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    try {
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
      })
    } catch {
      // handled in hook
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">
          {t('auth.createAccount')} ✨
        </h2>
        <p className="text-text-secondary">{t('auth.registerSubtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t('auth.firstName')}
            placeholder="John"
            value={form.firstName}
            onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))}
            error={errors.firstName}
            leftIcon={<User size={16} />}
            autoFocus
          />
          <Input
            label={t('auth.lastName')}
            placeholder="Doe"
            value={form.lastName}
            onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))}
            error={errors.lastName}
          />
        </div>

        <Input
          label={t('auth.email')}
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          error={errors.email}
          leftIcon={<Mail size={16} />}
        />

        <div>
          <Input
            label={t('auth.password')}
            type={showPassword ? 'text' : 'password'}
            placeholder="Min 8 characters"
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
          />
          {form.password && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 h-1 bg-surface-2 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(strength.score / 5) * 100}%`,
                    backgroundColor: strength.color,
                  }}
                />
              </div>
              <span className="text-xs" style={{ color: strength.color }}>
                {strength.label}
              </span>
            </div>
          )}
        </div>

        <Input
          label={t('auth.confirmPassword')}
          type="password"
          placeholder="Repeat password"
          value={form.confirmPassword}
          onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
          error={errors.confirmPassword}
          leftIcon={<Lock size={16} />}
        />

        <Button
          type="submit"
          fullWidth
          isLoading={isLoading}
          rightIcon={<ArrowRight size={16} />}
          className="mt-2"
        >
          {t('auth.signUp')}
        </Button>

        <p className="text-center text-sm text-text-secondary">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="text-primary hover:text-primary-light font-medium transition-colors">
            {t('auth.signIn')}
          </Link>
        </p>
      </form>
    </div>
  )
}
