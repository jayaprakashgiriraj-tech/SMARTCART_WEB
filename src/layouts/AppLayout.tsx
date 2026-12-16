import {
  Bell,
  ChevronLeft,
  ChevronRight,
  LogIn,
  LogOut,
  Menu,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Button, Dialog } from '../components'
import { SmartCartLogo } from '../components/SmartCartLogo'
import { APP_NAV_ITEMS, MOBILE_BOTTOM_TABS } from '../components/navigation/navConfig'
import { useAuth, useToast } from '../hooks'

export function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [quickQuery, setQuickQuery] = useState('')
  const navigate = useNavigate()
  const { user: activeUser, isAuthenticated, logout } = useAuth()
  const { notify } = useToast()

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    setLoggingOut(false)
    setLogoutConfirmOpen(false)
    setDrawerOpen(false)
    notify({
      title: 'Signed out',
      message: 'Your session has been ended.',
      tone: 'info',
    })
    navigate('/login')
  }

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = quickQuery.trim()
    navigate(trimmed ? `/search?query=${encodeURIComponent(trimmed)}` : '/search')
  }

  const primaryItems = APP_NAV_ITEMS.filter((item) => item.group === 'primary')
  const accountItems = APP_NAV_ITEMS.filter((item) => item.group === 'account')

  const renderNavLinks = (collapsed = false, onNavigate?: () => void) => (
    <div className="flex flex-1 flex-col justify-between gap-6 overflow-y-auto px-3 py-4">
      <div className="space-y-6">
        <div className="space-y-1">
          {!collapsed ? (
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#A0A7B8]">
              Explore & Shop
            </p>
          ) : null}
          {primaryItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#EEF0FF] font-semibold text-[#5050F0]'
                      : 'text-[#7A8398] hover:bg-[#FAFBFF] hover:text-[#1E2135]'
                  } ${collapsed ? 'justify-center px-2' : ''}`
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!collapsed ? <span>{item.label}</span> : null}
              </NavLink>
            )
          })}
        </div>

        <div className="space-y-1">
          {!collapsed ? (
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#A0A7B8]">
              Workspace & Account
            </p>
          ) : null}
          {accountItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#EEF0FF] font-semibold text-[#5050F0]'
                      : 'text-[#7A8398] hover:bg-[#FAFBFF] hover:text-[#1E2135]'
                  } ${collapsed ? 'justify-center px-2' : ''}`
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!collapsed ? <span>{item.label}</span> : null}
              </NavLink>
            )
          })}
        </div>
      </div>

      {!collapsed ? (
        <div className="rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-3.5">
          {isAuthenticated && activeUser ? (
            <div className="space-y-2.5">
              <Link
                to="/profile"
                onClick={onNavigate}
                className="flex items-center gap-2.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5050F0] text-xs font-bold text-white">
                  {activeUser.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#1E2135]">
                    {activeUser.name}
                  </p>
                  <p className="truncate text-[11px] text-[#7A8398]">
                    {activeUser.email}
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(true)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E6F5] bg-white px-3 py-1.5 text-xs font-semibold text-[#7A8398] transition-colors hover:border-rose-200 hover:bg-rose-50/50 hover:text-rose-600 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#1E2135]">
                Sync across Web & Android
              </p>
              <p className="text-[11px] leading-relaxed text-[#7A8398]">
                Sign in to manage alerts, saved comparisons, cart, and preferences.
              </p>
              <Link
                to="/login"
                onClick={onNavigate}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5050F0] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4F46E5]"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign in
              </Link>
            </div>
          )}
        </div>
      ) : null}
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#FAFBFF] text-[#1E2135]">
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r border-[#ECEFF8] bg-white transition-all duration-200 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#ECEFF8] px-4">
          <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
            <SmartCartLogo className="h-9 w-9" />
            {!sidebarCollapsed ? (
              <div className="leading-tight">
                <span className="block text-sm font-extrabold tracking-tight text-[#1E2135]">
                  SmartCart AI
                </span>
                <span className="block text-[10px] font-medium text-[#7A8398]">
                  Shop Smarter
                </span>
              </div>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-[#7A8398] hover:bg-[#FAFBFF] hover:text-[#1E2135] cursor-pointer"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavLinks(sidebarCollapsed)}
      </aside>

      {/* Tablet & Mobile Slide-Over Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden animate-fade-in">
          <div
            className="fixed inset-0 bg-[#15203B]/45 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#ECEFF8] px-4">
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-2.5"
              >
                <SmartCartLogo className="h-9 w-9" />
                <span className="text-sm font-extrabold text-[#1E2135]">
                  SmartCart AI
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="rounded-xl p-1.5 text-[#7A8398] hover:bg-[#FAFBFF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(false, () => setDrawerOpen(false))}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#ECEFF8] bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-2.5 lg:hidden">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl border border-[#ECEFF8] p-2 text-[#1E2135] hover:bg-[#FAFBFF] cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link to="/" className="inline-flex items-center gap-2 text-sm font-extrabold text-[#1E2135] sm:hidden">
                <SmartCartLogo className="h-7 w-7" />
                <span>SmartCart AI</span>
              </Link>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="hidden sm:flex flex-1 max-w-xl items-center relative"
            >
              <Sparkles className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#5050F0]" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder='Ask AI: "Best phone under ₹25,000 with a good camera"'
                className="h-10 w-full rounded-2xl border border-[#E2E6F5] bg-[#FAFBFF] pl-10 pr-20 text-sm text-[#1E2135] placeholder:text-[#A0A7B8] transition-colors focus:border-[#5050F0] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 inline-flex items-center gap-1 rounded-xl bg-[#5050F0] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4F46E5] cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
                Search
              </button>
            </form>

            <div className="flex items-center gap-2">
              <Link
                to="/search"
                aria-label="Search"
                className="sm:hidden rounded-xl border border-[#ECEFF8] p-2 text-[#5050F0] hover:bg-[#FAFBFF]"
              >
                <Search className="h-4 w-4" />
              </Link>
              <Link
                to="/price-tracking"
                aria-label="Price tracking alerts"
                className="rounded-xl border border-[#ECEFF8] p-2 text-[#7A8398] transition-colors hover:border-[#D0D7FF] hover:text-[#5050F0]"
                title="Price Alerts"
              >
                <Bell className="h-4 w-4" />
              </Link>
              <Link
                to={activeUser ? '/profile' : '/login'}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2E6F5] bg-white px-3 py-2 text-xs font-semibold text-[#1E2135] transition-colors hover:border-[#D0D7FF] hover:text-[#5050F0]"
              >
                {activeUser ? activeUser.name : 'Sign in'}
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:pb-10">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>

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

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Primary mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#ECEFF8] bg-white/95 backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-5 px-1 py-1">
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EEF0FF] text-[#5050F0] font-semibold'
                      : 'text-[#7A8398] hover:text-[#1E2135]'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
