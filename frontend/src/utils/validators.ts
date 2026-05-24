// ─── Email ────────────────────────────────────────────────────────────────────

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

// ─── Password ─────────────────────────────────────────────────────────────────

export function isValidPassword(password: string): boolean {
  return password.length >= 8
}

export function getPasswordStrength(password: string): {
  score: number
  label: string
  color: string
} {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  const levels = [
    { score: 0, label: 'Very Weak', color: '#ff6b6b' },
    { score: 1, label: 'Weak', color: '#ff6b6b' },
    { score: 2, label: 'Fair', color: '#ffd93d' },
    { score: 3, label: 'Good', color: '#00d4aa' },
    { score: 4, label: 'Strong', color: '#00d4aa' },
    { score: 5, label: 'Very Strong', color: '#6c63ff' },
  ]

  return levels[Math.min(score, 5)]
}

// ─── Amount ───────────────────────────────────────────────────────────────────

export function isValidAmount(value: string | number): boolean {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return !isNaN(num) && isFinite(num) && num > 0
}

// ─── Date ─────────────────────────────────────────────────────────────────────

export function isValidDate(dateStr: string): boolean {
  const date = new Date(dateStr)
  return !isNaN(date.getTime())
}

export function isFutureDate(dateStr: string): boolean {
  return new Date(dateStr) > new Date()
}

// ─── Phone ────────────────────────────────────────────────────────────────────

export function isValidPhone(phone: string): boolean {
  return /^\+?[\d\s\-()]{8,20}$/.test(phone.trim())
}

// ─── Form Validators ──────────────────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean
  message?: string
}

export function validateRequired(value: string, fieldName = 'This field'): ValidationResult {
  if (!value?.trim()) {
    return { valid: false, message: `${fieldName} is required` }
  }
  return { valid: true }
}

export function validateEmail(email: string): ValidationResult {
  const required = validateRequired(email, 'Email')
  if (!required.valid) return required
  if (!isValidEmail(email)) {
    return { valid: false, message: 'Please enter a valid email address' }
  }
  return { valid: true }
}

export function validatePassword(password: string): ValidationResult {
  const required = validateRequired(password, 'Password')
  if (!required.valid) return required
  if (!isValidPassword(password)) {
    return { valid: false, message: 'Password must be at least 8 characters' }
  }
  return { valid: true }
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string
): ValidationResult {
  const required = validateRequired(confirmPassword, 'Confirm password')
  if (!required.valid) return required
  if (password !== confirmPassword) {
    return { valid: false, message: 'Passwords do not match' }
  }
  return { valid: true }
}

export function validateAmount(value: string): ValidationResult {
  const required = validateRequired(value, 'Amount')
  if (!required.valid) return required
  if (!isValidAmount(value)) {
    return { valid: false, message: 'Please enter a valid amount' }
  }
  return { valid: true }
}
