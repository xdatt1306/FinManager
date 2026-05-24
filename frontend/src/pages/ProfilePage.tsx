import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Camera, Lock, Shield, Bell, User, Mail, Phone } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Card, { CardHeader, CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'

export default function ProfilePage() {
  const { t } = useTranslation()
  const { user, updateProfile, changePassword } = useAuth()
  const [editingProfile, setEditingProfile] = useState(false)
  const [editingPassword, setEditingPassword] = useState(false)
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phoneNumber: user?.phoneNumber || '',
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleProfileSave = async () => {
    setIsLoading(true)
    try {
      await updateProfile({
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        phoneNumber: profileForm.phoneNumber,
      })
      setEditingProfile(false)
    } catch {
      // handled in hook
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordSave = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) return
    setIsLoading(true)
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })
      setEditingPassword(false)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch {
      // handled in hook
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">{t('profile.title')}</h1>
        <p className="text-text-muted text-sm mt-1">{t('profile.subtitle')}</p>
      </div>

      {/* Profile Card */}
      <Card>
        <div className="flex items-center gap-5 mb-6 pb-6 border-b border-border/50">
          <div className="relative">
            <Avatar
              src={user?.avatarUrl}
              name={`${user?.firstName} ${user?.lastName}`}
              size="xl"
            />
            <button className="absolute bottom-0 right-0 w-7 h-7 bg-primary rounded-full flex items-center justify-center border-2 border-surface">
              <Camera size={12} className="text-white" />
            </button>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-text-primary">
              {user?.firstName} {user?.lastName}
            </h2>
            <p className="text-text-muted text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="success" dot>Active</Badge>
              <Badge variant="info">{user?.role}</Badge>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditingProfile(!editingProfile)}
          >
            {editingProfile ? t('common.cancel') : t('profile.editProfile')}
          </Button>
        </div>

        {editingProfile ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label={t('auth.firstName')}
                value={profileForm.firstName}
                onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))}
                leftIcon={<User size={16} />}
              />
              <Input
                label={t('auth.lastName')}
                value={profileForm.lastName}
                onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))}
              />
            </div>
            <Input
              label={t('auth.email')}
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
              leftIcon={<Mail size={16} />}
              hint="Email cannot be changed"
              disabled
            />
            <Input
              label="Phone Number"
              value={profileForm.phoneNumber}
              onChange={(e) => setProfileForm((p) => ({ ...p, phoneNumber: e.target.value }))}
              leftIcon={<Phone size={16} />}
              placeholder="+1 234 567 8900"
            />
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setEditingProfile(false)}>{t('common.cancel')}</Button>
              <Button isLoading={isLoading} onClick={handleProfileSave}>{t('common.save')}</Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'First Name', value: user?.firstName, icon: User },
              { label: 'Last Name', value: user?.lastName, icon: User },
              { label: 'Email', value: user?.email, icon: Mail },
              { label: 'Phone', value: user?.phoneNumber || 'Not set', icon: Phone },
            ].map((field) => {
              const Icon = field.icon
              return (
                <div key={field.label} className="flex items-center gap-3 p-3 bg-surface-2 rounded-xl">
                  <Icon size={16} className="text-text-muted shrink-0" />
                  <div>
                    <p className="text-xs text-text-muted">{field.label}</p>
                    <p className="text-sm font-medium text-text-primary">{field.value}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Security Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            <span className="flex items-center gap-2">
              <Lock size={16} className="text-primary" />
              {t('profile.security')}
            </span>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditingPassword(!editingPassword)}
          >
            {editingPassword ? t('common.cancel') : t('profile.changePassword')}
          </Button>
        </CardHeader>

        {editingPassword ? (
          <div className="flex flex-col gap-4">
            <Input
              label={t('profile.currentPassword')}
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
              leftIcon={<Lock size={16} />}
            />
            <Input
              label={t('profile.newPassword')}
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
              leftIcon={<Lock size={16} />}
            />
            <Input
              label={t('profile.confirmNewPassword')}
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              leftIcon={<Lock size={16} />}
              error={
                passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword
                  ? 'Passwords do not match'
                  : undefined
              }
            />
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setEditingPassword(false)}>{t('common.cancel')}</Button>
              <Button isLoading={isLoading} onClick={handlePasswordSave}>{t('common.save')}</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-surface-2 rounded-xl">
              <div className="flex items-center gap-3">
                <Lock size={16} className="text-text-muted" />
                <div>
                  <p className="text-sm font-medium text-text-primary">Password</p>
                  <p className="text-xs text-text-muted">Last changed 30 days ago</p>
                </div>
              </div>
              <Badge variant="success" dot>Set</Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-surface-2 rounded-xl">
              <div className="flex items-center gap-3">
                <Shield size={16} className="text-text-muted" />
                <div>
                  <p className="text-sm font-medium text-text-primary">{t('profile.twoFactor')}</p>
                  <p className="text-xs text-text-muted">
                    {user?.twoFactorEnabled ? 'Enabled' : 'Not configured'}
                  </p>
                </div>
              </div>
              <Button variant={user?.twoFactorEnabled ? 'danger' : 'outline'} size="sm">
                {user?.twoFactorEnabled ? t('profile.disableTwoFactor') : t('profile.enableTwoFactor')}
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A' },
            { label: 'Account Type', value: user?.role || 'USER' },
            { label: 'Currency', value: user?.currency || 'USD' },
            { label: 'Language', value: user?.language === 'vi' ? 'Vietnamese' : 'English' },
          ].map((item) => (
            <div key={item.label} className="p-3 bg-surface-2 rounded-xl">
              <p className="text-xs text-text-muted">{item.label}</p>
              <p className="text-sm font-medium text-text-primary">{item.value}</p>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  )
}
