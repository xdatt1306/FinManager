import api from './api'
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
} from '../types'

export const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data)
    return response.data
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data)
    return response.data
  },

  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout')
    } catch {
      // Ignore errors during logout
    }
  },

  refreshToken: async (refreshToken: string): Promise<{ token: string }> => {
    const response = await api.post<{ token: string }>('/auth/refresh', {
      refreshToken,
    })
    return response.data
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get<User>('/auth/me')
    return response.data
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await api.put<User>('/auth/profile', data)
    return response.data
  },

  changePassword: async (data: {
    currentPassword: string
    newPassword: string
  }): Promise<void> => {
    await api.post('/auth/change-password', data)
  },

  forgotPassword: async (email: string): Promise<void> => {
    await api.post('/auth/forgot-password', { email })
  },

  resetPassword: async (data: {
    token: string
    password: string
  }): Promise<void> => {
    await api.post('/auth/reset-password', data)
  },

  verifyEmail: async (token: string): Promise<void> => {
    await api.post('/auth/verify-email', { token })
  },

  enableTwoFactor: async (): Promise<{ qrCode: string; secret: string }> => {
    const response = await api.post<{ qrCode: string; secret: string }>(
      '/auth/2fa/enable'
    )
    return response.data
  },

  verifyTwoFactor: async (code: string): Promise<void> => {
    await api.post('/auth/2fa/verify', { code })
  },

  disableTwoFactor: async (code: string): Promise<void> => {
    await api.post('/auth/2fa/disable', { code })
  },
}
