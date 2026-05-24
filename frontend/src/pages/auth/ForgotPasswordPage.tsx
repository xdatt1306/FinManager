import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { validateEmail } from '../../utils/validators'

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const { forgotPassword, isLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const result = validateEmail(email)
    if (!result.valid) {
      setError(result.message!)
      return
    }
    setError('')
    try {
      await forgotPassword(email)
      setSent(true)
    } catch {
      // handled in hook
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <div className="w-16 h-16 bg-teal/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="text-teal" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Check your email</h2>
        <p className="text-text-secondary mb-6">
          We've sent a password reset link to <strong>{email}</strong>
        </p>
        <Link
          to="/login"
          className="text-primary hover:text-primary-light font-medium transition-colors text-sm"
        >
          ← Back to login
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">
          {t('auth.resetPassword')} 🔐
        </h2>
        <p className="text-text-secondary">
          Enter your email and we'll send you a link to reset your password.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label={t('auth.email')}
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
          leftIcon={<Mail size={16} />}
          autoFocus
        />

        <Button
          type="submit"
          fullWidth
          isLoading={isLoading}
          className="mt-2"
        >
          {t('auth.sendResetLink')}
        </Button>

        <Link
          to="/login"
          className="flex items-center justify-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft size={14} />
          {t('common.back')} to login
        </Link>
      </form>
    </div>
  )
}
