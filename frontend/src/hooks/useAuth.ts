import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'
import { authService } from '../services/authService'
import type { LoginRequest, RegisterRequest } from '../types'

export function useAuth() {
  const navigate = useNavigate()
  const { user, token, isAuthenticated, isLoading, setAuth, setUser, logout: storeLogout, setLoading } =
    useAuthStore()

  const login = useCallback(
    async (data: LoginRequest) => {
      setLoading(true)
      try {
        const response = await authService.login(data)
        setAuth(response.user, response.token, response.refreshToken)
        toast.success('Welcome back!')
        navigate('/dashboard')
      } catch (error: unknown) {
        const err = error as { response?: { data?: { message?: string } } }
        toast.error(err?.response?.data?.message || 'Login failed. Please check your credentials.')
        throw error
      } finally {
        setLoading(false)
      }
    },
    [navigate, setAuth, setLoading]
  )

  const register = useCallback(
    async (data: RegisterRequest) => {
      setLoading(true)
      try {
        const response = await authService.register(data)
        setAuth(response.user, response.token, response.refreshToken)
        toast.success('Account created successfully!')
        navigate('/dashboard')
      } catch (error: unknown) {
        const err = error as { response?: { data?: { message?: string } } }
        toast.error(err?.response?.data?.message || 'Registration failed. Please try again.')
        throw error
      } finally {
        setLoading(false)
      }
    },
    [navigate, setAuth, setLoading]
  )

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // Ignore
    } finally {
      storeLogout()
      navigate('/login')
      toast.success('Logged out successfully')
    }
  }, [navigate, storeLogout])

  const updateProfile = useCallback(
    async (data: Parameters<typeof authService.updateProfile>[0]) => {
      try {
        const updated = await authService.updateProfile(data)
        setUser(updated)
        toast.success('Profile updated successfully')
        return updated
      } catch (error: unknown) {
        const err = error as { response?: { data?: { message?: string } } }
        toast.error(err?.response?.data?.message || 'Failed to update profile')
        throw error
      }
    },
    [setUser]
  )

  const changePassword = useCallback(
    async (data: { currentPassword: string; newPassword: string }) => {
      try {
        await authService.changePassword(data)
        toast.success('Password changed successfully')
      } catch (error: unknown) {
        const err = error as { response?: { data?: { message?: string } } }
        toast.error(err?.response?.data?.message || 'Failed to change password')
        throw error
      }
    },
    []
  )

  const forgotPassword = useCallback(async (email: string) => {
    try {
      await authService.forgotPassword(email)
      toast.success('Password reset link sent to your email')
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      toast.error(err?.response?.data?.message || 'Failed to send reset link')
      throw error
    }
  }, [])

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
  }
}
