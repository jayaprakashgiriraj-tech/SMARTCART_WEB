import { AlertCircle, Check, Compass, PackageSearch, RefreshCw, Scale, Search, X } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  Input,
  ProductCard,
  ProductCardSkeleton,
} from '../components'
import { useAuth, useToast } from '../hooks'
import { catalogService, extractApiError, userActionsService } from '../services'
import type { ApiProduct } from '../types'
import { formatINR } from '../utilities'

export function DiscoverPage() {
  const { user, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [selectedNeed, setSelectedNeed] = useState('All')
  const [searchInput, setSearchInput] = useState('')
  const [availableNeeds, setAvailableNeeds] = useState<string[]>([])
  const [products, setProducts] = useState<ApiProduct[]>([])
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set())
  const [compareSelection, setCompareSelection] = useState<ApiProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDiscover = useCallback(async (need: string, search: string) => {
    setLoading(true)
    setError(null)
    try {
      const res = await catalogService.discover({
        need,
        search: search.trim() || undefined,
      })
      setAvailableNeeds(res.available_needs ?? [])
      setProducts(res.products ?? [])
    } catch (err) {
      setError(extractApiError(err, 'Failed to load discovery feed.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadDiscover(selectedNeed, '')
  }, [selectedNeed, loadDiscover])

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setWishlistIds(new Set())
      return
    }
    userActionsService
      .getWishlist(user.id)
      .then((res) => setWishlistIds(new Set(res.wishlist.map((w) => w.id))))
      .catch(() => {})
  }, [isAuthenticated, user?.id])

  const handleSearch = (event: FormEvent) => {
    event.preventDefault()
    void loadDiscover(selectedNeed, searchInput)
  }

  const toggleComparePick = (product: ApiProduct) => {
    setCompareSelection((prev) => {
      const exists = prev.some((p) => p.id === product.id)
      if (exists) {
        return prev.filter((p) => p.id !== product.id)
      }
      if (prev.length >= 2) {
        return [prev[1], product]
      }
      return [...prev, product]
    })
  }

  const handleWishlist = async (product: ApiProduct) => {
    if (!isAuthenticated || !user?.id) {
      notify({ title: 'Sign in required', message: 'Sign in to save wishlist items.', tone: 'info' })
      navigate('/login')
      return
    }
    try {
      const res = await userActionsService.toggleWishlist(user.id, product.id)
      setWishlistIds((prev) => {
        const next = new Set(prev)
        if (res.is_wishlisted) next.add(product.id)
        else next.delete(product.id)
        return next
      })
      notify({
        title: res.is_wishlisted ? 'Added to wishlist' : 'Removed from wishlist',
        message: product.name,
        tone: 'success',
      })
    } catch (err) {
      notify({ title: 'Wishlist failed', message: extractApiError(err), tone: 'error' })
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
            <Compass className="h-3.5 w-3.5" />
            Need-Based Discovery
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E2135]">
            Discover Products by Need
          </h1>
          <p className="mt-1 text-xs text-[#7A8398]">
            Filter by real use-case tags and pick up to 2 products to compare side by side.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex w-full max-w-sm items-center gap-2">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Filter by brand or spec..."
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Button type="submit" size="md">
            Filter
          </Button>
        </form>
      </div>

      {/* Need Chips */}
      <div className="flex flex-wrap gap-2">
        {['All', ...availableNeeds].map((need) => {
          const active = selectedNeed === need
          return (
            <button
              key={need}
              type="button"
              onClick={() => setSelectedNeed(need)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#5050F0] text-white'
                  : 'border border-[#ECEFF8] bg-white text-[#7A8398] hover:border-[#D0D7FF] hover:text-[#1E2135]'
              }`}
            >
              {need}
            </button>
          )
        })}
      </div>

      {/* Compare Tray */}
      {compareSelection.length > 0 ? (
        <Card className="border-[#D0D7FF] bg-[#EEF0FF]/40">
          <CardBody className="flex flex-wrap items-center justify-between gap-3 py-3.5 px-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="indigo">
                <Scale className="h-3 w-3" />
                {compareSelection.length}/2 selected
              </Badge>
              {compareSelection.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D0D7FF] bg-white px-3 py-1 text-xs font-semibold text-[#1E2135]"
                >
                  {item.name} ({formatINR(item.numeric_price)})
                  <button
                    type="button"
                    onClick={() => toggleComparePick(item)}
                    aria-label={`Remove ${item.name}`}
                    className="text-[#7A8398] hover:text-rose-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setCompareSelection([])}>
                Clear
              </Button>
              <Button
                size="sm"
                disabled={compareSelection.length < 2}
                leftIcon={<Check className="h-3.5 w-3.5" />}
                onClick={() =>
                  navigate(
                    `/compare?prod1=${encodeURIComponent(compareSelection[0].name)}&prod2=${encodeURIComponent(compareSelection[1].name)}`,
                  )
                }
              >
                Compare Selected
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      ) : error ? (
        <EmptyState
          icon={<AlertCircle className="h-5 w-5 text-rose-600" />}
          title="Could not load discovery feed"
          description={error}
          action={
            <Button
              size="sm"
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => void loadDiscover(selectedNeed, searchInput)}
            >
              Retry
            </Button>
          }
        />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-5 w-5" />}
          title="No matching products"
          description={`No products found for "${selectedNeed}"${searchInput ? ` matching "${searchInput}"` : ''}.`}
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setSelectedNeed('All')
                setSearchInput('')
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              wishlisted={wishlistIds.has(product.id)}
              onWishlistToggle={(p) => void handleWishlist(p)}
              onOpen={(p) => navigate(`/product/${encodeURIComponent(p.id)}`)}
              onCompare={(p) => toggleComparePick(p)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
