import {
  Bell,
  BookmarkCheck,
  Heart,
  LogIn,
  Plus,
  Scale,
  ShoppingCart,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardBody,
  DashboardSkeleton,
  EmptyState,
  StockBadge,
} from '../components'
import { useAuth, useToast } from '../hooks'
import { extractApiError, priceTrackingService, userActionsService } from '../services'
import type {
  CartListResponse,
  PriceAlertItem,
  SavedComparisonItem,
  WishlistItem,
} from '../types'
import { formatINR } from '../utilities'

type SavedTab = 'comparisons' | 'wishlist' | 'cart' | 'alerts'

export function SavedDecisionsPage() {
  const { user, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [tab, setTab] = useState<SavedTab>('comparisons')
  const [loading, setLoading] = useState(true)
  const [comparisons, setComparisons] = useState<SavedComparisonItem[]>([])
  const [wishlist, setWishlist] = useState<WishlistItem[]>([])
  const [cart, setCart] = useState<CartListResponse | null>(null)
  const [alerts, setAlerts] = useState<PriceAlertItem[]>([])

  const loadAll = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setLoading(false)
      return
    }
    setLoading(true)
    const [compRes, wishRes, cartRes, alertRes] = await Promise.allSettled([
      userActionsService.getSavedComparisons(user.id),
      userActionsService.getWishlist(user.id),
      userActionsService.getCart(user.id),
      priceTrackingService.listAlerts(),
    ])

    if (compRes.status === 'fulfilled') setComparisons(compRes.value.comparisons ?? [])
    if (wishRes.status === 'fulfilled') setWishlist(wishRes.value.wishlist ?? [])
    if (cartRes.status === 'fulfilled') setCart(cartRes.value)
    if (alertRes.status === 'fulfilled') setAlerts(alertRes.value.alerts ?? [])
    setLoading(false)
  }, [isAuthenticated, user?.id])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  if (!isAuthenticated || !user) {
    return (
      <EmptyState
        icon={<BookmarkCheck className="h-5 w-5" />}
        title="Sign in to view Saved Decisions & Cart"
        description="Your saved comparisons, wishlisted products, active price alerts, and shopping cart sync with your SmartCart account."
        action={
          <Link to="/login">
            <Button leftIcon={<LogIn className="h-4 w-4" />}>Sign in</Button>
          </Link>
        }
      />
    )
  }

  if (loading) return <DashboardSkeleton />

  const handleRemoveComparison = async (comparisonId: number) => {
    try {
      await userActionsService.removeComparison(user.id, comparisonId)
      setComparisons((prev) => prev.filter((c) => c.comparison_id !== comparisonId))
      notify({ title: 'Comparison removed', tone: 'info' })
    } catch (err) {
      notify({ title: 'Remove failed', message: extractApiError(err), tone: 'error' })
    }
  }

  const handleToggleWishlist = async (productId: string) => {
    try {
      await userActionsService.toggleWishlist(user.id, productId)
      setWishlist((prev) => prev.filter((w) => w.id !== productId))
      notify({ title: 'Removed from wishlist', tone: 'info' })
    } catch (err) {
      notify({ title: 'Update failed', message: extractApiError(err), tone: 'error' })
    }
  }

  const handleAddToCart = async (productId: string) => {
    try {
      await userActionsService.addToCart(user.id, productId, 1)
      const nextCart = await userActionsService.getCart(user.id)
      setCart(nextCart)
      notify({ title: 'Added to cart', tone: 'success' })
    } catch (err) {
      notify({ title: 'Cart error', message: extractApiError(err), tone: 'error' })
    }
  }

  const handleRemoveCartItem = async (productId: string) => {
    try {
      await userActionsService.removeFromCart(user.id, productId)
      const nextCart = await userActionsService.getCart(user.id)
      setCart(nextCart)
      notify({ title: 'Removed from cart', tone: 'info' })
    } catch (err) {
      notify({ title: 'Cart error', message: extractApiError(err), tone: 'error' })
    }
  }

  const handleRemoveAlert = async (productId: string) => {
    try {
      await priceTrackingService.removeAlert(productId)
      setAlerts((prev) => prev.filter((a) => a.product_id !== productId))
      notify({ title: 'Price alert deactivated', tone: 'info' })
    } catch (err) {
      notify({ title: 'Alert error', message: extractApiError(err), tone: 'error' })
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
          <BookmarkCheck className="h-3.5 w-3.5" />
          Shopper Library
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E2135]">
          Saved Decisions, Wishlist & Cart
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'comparisons', label: `Comparisons (${comparisons.length})`, icon: Scale },
            { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
            { id: 'cart', label: `Cart (${cart?.total_items ?? 0})`, icon: ShoppingCart },
            { id: 'alerts', label: `Price Alerts (${alerts.length})`, icon: Bell },
          ] as const
        ).map((item) => {
          const Icon = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#5050F0] text-white'
                  : 'border border-[#ECEFF8] bg-white text-[#7A8398] hover:text-[#1E2135]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          )
        })}
      </div>

      {tab === 'comparisons' ? (
        comparisons.length === 0 ? (
          <EmptyState
            icon={<Scale className="h-5 w-5" />}
            title="No saved comparisons yet"
            description="Compare two products side-by-side and click Save Decision to keep them here."
            action={
              <Button size="sm" onClick={() => navigate('/compare')}>
                Compare Products
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {comparisons.map((comp) => (
              <Card key={comp.comparison_id}>
                <CardBody className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#1E2135]">
                        {comp.p1_name} vs {comp.p2_name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#7A8398]">{comp.summary}</p>
                    </div>
                    <Badge tone="teal">{comp.winner_name ?? 'Winner'}</Badge>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <Link
                      to={`/compare?prod1=${encodeURIComponent(comp.p1_name)}&prod2=${encodeURIComponent(comp.p2_name)}`}
                    >
                      <Button size="sm" variant="secondary">
                        Open Comparison
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Trash2 className="h-3.5 w-3.5 text-rose-600" />}
                      onClick={() => void handleRemoveComparison(comp.comparison_id)}
                    >
                      Remove
                    </Button>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )
      ) : null}

      {tab === 'wishlist' ? (
        wishlist.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-5 w-5" />}
            title="Your wishlist is empty"
            description="Tap the heart icon on any product card to save items for price drops."
            action={
              <Button size="sm" onClick={() => navigate('/discover')}>
                Explore Products
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((item) => (
              <Card key={item.wishlist_id}>
                <CardBody className="space-y-3 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase text-[#7A8398]">
                      {item.brand}
                    </span>
                    <StockBadge available={item.is_available ?? item.stock_quantity > 0} />
                  </div>
                  <Link
                    to={`/product/${encodeURIComponent(item.id)}`}
                    className="block text-sm font-bold text-[#1E2135] hover:text-[#5050F0]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-base font-extrabold text-[#5050F0]">
                    {formatINR(item.numeric_price)}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      size="sm"
                      disabled={!(item.is_available ?? item.stock_quantity > 0)}
                      onClick={() => void handleAddToCart(item.id)}
                    >
                      Add to Cart
                    </Button>
                    <Link to={`/price-tracking/${encodeURIComponent(item.id)}`}>
                      <Button size="sm" variant="secondary">
                        Track
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => void handleToggleWishlist(item.id)}
                    >
                      Remove
                    </Button>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )
      ) : null}

      {tab === 'cart' ? (
        !cart || cart.cart.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="h-5 w-5" />}
            title="Your shopping cart is empty"
            description="Add products from any detail page to track your total budget."
            action={
              <Button size="sm" onClick={() => navigate('/search')}>
                Browse Catalog
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            <Card>
              <CardBody className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-semibold text-[#7A8398]">
                    Cart Summary ({cart.total_items} item{cart.total_items === 1 ? '' : 's'})
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#1E2135]">
                    {formatINR(cart.total_amount)}
                  </p>
                </div>
                <Badge tone="teal">Synced with Android</Badge>
              </CardBody>
            </Card>

            <div className="space-y-3">
              {cart.cart.map((item) => (
                <Card key={item.cart_id}>
                  <CardBody className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div>
                      <Link
                        to={`/product/${encodeURIComponent(item.product_id)}`}
                        className="text-sm font-bold text-[#1E2135] hover:text-[#5050F0]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-[#7A8398]">
                        {formatINR(item.numeric_price)} × {item.quantity} ={' '}
                        <span className="font-bold text-[#1E2135]">
                          {formatINR(item.item_total)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<Plus className="h-3.5 w-3.5" />}
                        onClick={() => void handleAddToCart(item.product_id)}
                      >
                        +1
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<Trash2 className="h-3.5 w-3.5 text-rose-600" />}
                        onClick={() => void handleRemoveCartItem(item.product_id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        )
      ) : null}

      {tab === 'alerts' ? (
        alerts.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-5 w-5" />}
            title="No active target price alerts"
            description="Set a target price on any product in Price Tracker to be alerted on drops."
            action={
              <Button size="sm" onClick={() => navigate('/price-tracking')}>
                Open Price Tracker
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {alerts.map((alert) => (
              <Card key={alert.product_id}>
                <CardBody className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/price-tracking/${encodeURIComponent(alert.product_id)}`}
                        className="text-sm font-bold text-[#1E2135] hover:text-[#5050F0]"
                      >
                        {alert.product_name}
                      </Link>
                      <p className="mt-0.5 text-xs text-[#7A8398]">
                        Current: {formatINR(alert.current_catalog_price)}
                      </p>
                    </div>
                    <Badge tone="indigo">Target {formatINR(alert.target_price)}</Badge>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <Link to={`/price-tracking/${encodeURIComponent(alert.product_id)}`}>
                      <Button size="sm" variant="secondary">
                        View History
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => void handleRemoveAlert(alert.product_id)}
                    >
                      Deactivate
                    </Button>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )
      ) : null}
    </div>
  )
}
