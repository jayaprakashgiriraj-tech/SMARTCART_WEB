import { AlertCircle, Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button, Card, CardBody, Input } from '../components'
import { useAuth, useToast } from '../hooks'
import { extractApiError } from '../services'

export function SignUpPage() {
  const { isAuthenticated, signup } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nameTrim = fullName.trim()
    const emailTrim = email.trim()

    if (!nameTrim || !emailTrim || !password || !confirmPassword) {
      setErrorMessage('Please fill in all fields.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      setErrorMessage('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const user = await signup(nameTrim, emailTrim, password)
      notify({
        title: 'Account created',
        message: `Welcome to SmartCart AI, ${user.name}!`,
        tone: 'success',
      })
      navigate('/', { replace: true })
    } catch (err) {
      setErrorMessage(extractApiError(err, 'Could not create account.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="animate-slide-up">
      <CardBody className="space-y-6 p-7">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
            New Account
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E2135]">
            Create your SmartCart account
          </h1>
          <p className="mt-1 text-xs text-[#7A8398]">
            Your account works seamlessly across both SmartCart Android and Web.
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

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Full Name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Johnson"
            leftIcon={<User className="h-4 w-4" />}
            disabled={isSubmitting}
          />

          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            leftIcon={<Mail className="h-4 w-4" />}
            disabled={isSubmitting}
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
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
            label="Confirm Password"
            type={showConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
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
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </Button>
        </form>

        <div className="border-t border-[#ECEFF8] pt-4 text-center text-xs text-[#7A8398]">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#5050F0] hover:underline">
            Sign in
          </Link>
        </div>
      </CardBody>
    </Card>
  )
}
