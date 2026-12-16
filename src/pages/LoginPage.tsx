import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button, Card, CardBody, Input } from '../components'
import { useAuth, useToast } from '../hooks'
import { extractApiError } from '../services'

export function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const trimmedEmail = email.trim()

    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both email and password.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const user = await login(trimmedEmail, password)
      notify({
        title: `Welcome back, ${user.name}`,
        message: 'Signed in with your SmartCart account.',
        tone: 'success',
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setErrorMessage(extractApiError(err, 'Invalid email or password.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="animate-slide-up">
      <CardBody className="space-y-6 p-7">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
            Account Access
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E2135]">
            Sign in to SmartCart AI
          </h1>
          <p className="mt-1 text-xs text-[#7A8398]">
            Use your existing Android or SmartCart account to sync alerts, saved comparisons, and cart.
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
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            leftIcon={<Lock className="h-4 w-4" />}
            disabled={isSubmitting}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="rounded-lg p-1.5 text-[#7A8398] hover:text-[#1E2135] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            }
          />

          <div className="flex items-center justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-[#5050F0] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <div className="border-t border-[#ECEFF8] pt-4 text-center text-xs text-[#7A8398]">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-bold text-[#5050F0] hover:underline">
            Create one
          </Link>
          <span className="mx-2 text-[#D0D7FF]">·</span>
          <Link to="/welcome" className="font-semibold text-[#7A8398] hover:text-[#1E2135]">
            Tour
          </Link>
        </div>
      </CardBody>
    </Card>
  )
}
