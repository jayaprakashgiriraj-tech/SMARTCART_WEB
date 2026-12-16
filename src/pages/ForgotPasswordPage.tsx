import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Card, CardBody, Input } from '../components'
import { useToast } from '../hooks'
import { authService, extractApiError } from '../services'

export function ForgotPasswordPage() {
  const { notify } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const emailTrim = email.trim()

    if (!emailTrim || !newPassword || !confirmPassword) {
      setErrorMessage('Please fill in all fields.')
      setSuccessMessage(null)
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      setErrorMessage('Please enter a valid email address.')
      setSuccessMessage(null)
      return
    }
    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.')
      setSuccessMessage(null)
      return
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      setSuccessMessage(null)
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const res = await authService.resetPassword(emailTrim, newPassword)
      if (!res.success) {
        setErrorMessage(res.message || 'Password reset failed.')
        return
      }
      const msg = res.message || 'Password reset successfully'
      setSuccessMessage(msg)
      notify({
        title: 'Password updated',
        message: 'You can now sign in with your new password.',
        tone: 'success',
      })
      window.setTimeout(() => navigate('/login', { replace: true }), 1100)
    } catch (err) {
      setErrorMessage(extractApiError(err, 'Unable to reset password.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="animate-slide-up">
      <CardBody className="space-y-6 p-7">
        <div>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5050F0] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign in
          </Link>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#1E2135]">
            Reset your password
          </h1>
          <p className="mt-1 text-xs text-[#7A8398]">
            Enter your registered email and choose a new password (minimum 8 characters).
          </p>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-medium text-emerald-700"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Registered Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            leftIcon={<Mail className="h-4 w-4" />}
            disabled={isSubmitting}
          />

          <Input
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 8 characters"
            leftIcon={<Lock className="h-4 w-4" />}
            disabled={isSubmitting}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="rounded-lg p-1.5 text-[#7A8398] hover:text-[#1E2135] cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          <Input
            label="Confirm New Password"
            type={showConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            leftIcon={<Lock className="h-4 w-4" />}
            disabled={isSubmitting}
            rightElement={
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="rounded-lg p-1.5 text-[#7A8398] hover:text-[#1E2135] cursor-pointer"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
            {isSubmitting ? 'Updating password...' : 'Update password'}
          </Button>
        </form>
      </CardBody>
    </Card>
  )
}
