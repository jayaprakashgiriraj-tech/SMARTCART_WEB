import { BookmarkCheck, LogOut, Mail, ShieldCheck, SlidersHorizontal, UserCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge, Button, Card, CardBody, CardHeader, Dialog } from '../components'
import { useAuth, useToast } from '../hooks'

export function ProfilePage() {
  const { user, logout } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    setLoggingOut(false)
    setLogoutConfirmOpen(false)
    notify({
      title: 'Signed out',
      message: 'Your session token has been revoked.',
      tone: 'info',
    })
    navigate('/login', { replace: true })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-in">
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-4">
            {user?.profile_photo ? (
              <img
                src={user.profile_photo}
                alt={user.name}
                loading="lazy"
                decoding="async"
                className="h-16 w-16 rounded-2xl border border-[#ECEFF8] object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5050F0] text-lg font-extrabold text-white">
                {(user?.name ?? 'SC').slice(0, 2).toUpperCase()}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-[#1E2135]">
                  {user?.name ?? 'SmartCart Shopper'}
                </h1>
                <Badge tone="teal">
                  <UserCheck className="h-3 w-3" />
                  Authenticated
                </Badge>
              </div>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#7A8398]">
                <Mail className="h-3.5 w-3.5" />
                {user?.email}
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            loading={loggingOut}
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={() => setLogoutConfirmOpen(true)}
          >
            {loggingOut ? 'Signing out...' : 'Sign out'}
          </Button>
        </CardBody>
      </Card>

      <Dialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        title="Sign out of SmartCart AI?"
        subtitle="You can sign back in anytime using your Web or Android account."
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLogoutConfirmOpen(false)}
              disabled={loggingOut}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={loggingOut}
              onClick={() => void handleLogout()}
            >
              Sign out
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#7A8398]">
          Your saved comparisons, wishlist, cart, and price alerts remain synced to your account.
        </p>
      </Dialog>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card interactive>
          <CardHeader title="Shopping Preferences" subtitle="Budget ceiling, categories & alerts" />
          <CardBody className="flex items-center justify-between gap-3">
            <span className="text-xs text-[#7A8398]">Synced via preferences API</span>
            <Link to="/preferences">
              <Button size="sm" variant="secondary" leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}>
                Open
              </Button>
            </Link>
          </CardBody>
        </Card>

        <Card interactive>
          <CardHeader title="Saved Decisions & Cart" subtitle="Comparisons, wishlist & price alerts" />
          <CardBody className="flex items-center justify-between gap-3">
            <span className="text-xs text-[#7A8398]">Shared with Android app</span>
            <Link to="/saved">
              <Button size="sm" variant="secondary" leftIcon={<BookmarkCheck className="h-3.5 w-3.5" />}>
                Open
              </Button>
            </Link>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardBody className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#5050F0]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1E2135]">Session Security</p>
              <p className="text-xs text-[#7A8398]">
                64-char SHA-256 Bearer token active in smart_cart.user_auth_tokens.
              </p>
            </div>
          </div>
          <Link to="/profile/edit">
            <Button size="sm" variant="ghost">
              Edit Profile
            </Button>
          </Link>
        </CardBody>
      </Card>
    </div>
  )
}
