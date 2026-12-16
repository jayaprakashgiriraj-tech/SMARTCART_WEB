import { AlertCircle, PackageSearch, RefreshCw, Search, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  Input,
  ProductCard,
  ProductCardSkeleton,
  Select,
} from '../components'
import { useAuth, useToast } from '../hooks'
import { catalogService, extractApiError, userActionsService } from '../services'
import type { ApiCategory, ApiProduct } from '../types'

const BUDGET_PRESETS = [
  { label: 'Any Budget', value: '' },
  { label: 'Under ₹15,000', value: '15000' },
  { label: 'Under ₹25,000', value: '25000' },
  { label: 'Under ₹50,000', value: '50000' },
  { label: 'Under ₹1,00,000', value: '100000' },
]

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [query, setQuery] = useState(searchParams.get('query') ?? '')
  const [category, setCategory] = useState(searchParams.get('category') ?? 'All')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxBudget') ?? '')
  const [sortBy, setSortBy] = useState('match')

  const [categories, setCategories] = useState<ApiCategory[]>([])
  const [products, setProducts] = useState<ApiProduct[]>([])
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestSeqRef = useRef(0)

  const runSearch = useCallback(
    async (q: string, cat: string, budgetStr: string, sort: string) => {
      const seq = ++requestSeqRef.current
      setLoading(true)
      setError(null)
      try {
        const parsedBudget = Number(budgetStr)
        const res = await catalogService.search({
          query: q.trim() || undefined,
          category: cat === 'All' ? undefined : cat,
          max_price: Number.isFinite(parsedBudget) && parsedBudget > 0 ? parsedBudget : undefined,
          sort_by: sort,
          user_id: user?.id,
        })
        if (seq === requestSeqRef.current) {
          setProducts(res.products ?? [])
        }
      } catch (err) {
        if (seq === requestSeqRef.current) {
          setError(extractApiError(err, 'Search failed.'))
        }
      } finally {
        if (seq === requestSeqRef.current) {
          setLoading(false)
        }
      }
    },
    [user?.id],
  )

  useEffect(() => {
    const trimmed = query.trim()
    const currentParam = (searchParams.get('query') ?? '').trim()
    if (trimmed === currentParam) return

    const timer = window.setTimeout(() => {
      const nextParams = new URLSearchParams(searchParams)
      if (trimmed) nextParams.set('query', trimmed)
      else nextParams.delete('query')
      setSearchParams(nextParams, { replace: true })
    }, 350)

    return () => window.clearTimeout(timer)
  }, [query, searchParams, setSearchParams])

  useEffect(() => {
    catalogService
      .getCategories()
      .then(setCategories)
      .catch(() => {})
  }, [])

  useEffect(() => {
    const q = searchParams.get('query') ?? ''
    const cat = searchParams.get('category') ?? 'All'
    const b = searchParams.get('maxBudget') ?? ''
    setQuery(q)
    setCategory(cat)
    setMaxPrice(b)
    void runSearch(q, cat, b, sortBy)
  }, [searchParams, sortBy, runSearch])

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return
    userActionsService
      .getWishlist(user.id)
      .then((res) => setWishlistIds(new Set(res.wishlist.map((w) => w.id))))
      .catch(() => {})
  }, [isAuthenticated, user?.id])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const nextParams = new URLSearchParams()
    if (query.trim()) nextParams.set('query', query.trim())
    if (category && category !== 'All') nextParams.set('category', category)
    if (maxPrice && Number(maxPrice) > 0) nextParams.set('maxBudget', maxPrice)
    setSearchParams(nextParams)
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
      <div>
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
          <Sparkles className="h-3.5 w-3.5" />
          Smart Search & Filters
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E2135]">
          Search Catalog
        </h1>
      </div>

      <Card>
        <CardBody className="space-y-4 p-5">
          <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <Input
                label="Search Query"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Phone, laptop, brand, camera, battery..."
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>

            <div className="md:col-span-3">
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { label: 'All Categories', value: 'All' },
                  ...categories.map((c) => ({ label: c.name, value: c.name })),
                ]}
              />
            </div>

            <div className="md:col-span-2">
              <Input
                label="Max Budget (₹)"
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="e.g. 25000"
              />
            </div>

            <div className="md:col-span-2 flex items-end">
              <Button type="submit" fullWidth>
                Search
              </Button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEFF8] pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[#7A8398]">Quick budget:</span>
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setMaxPrice(preset.value)
                    const nextParams = new URLSearchParams(searchParams)
                    if (preset.value) nextParams.set('maxBudget', preset.value)
                    else nextParams.delete('maxBudget')
                    setSearchParams(nextParams)
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    maxPrice === preset.value
                      ? 'bg-[#5050F0] text-white'
                      : 'border border-[#ECEFF8] bg-[#FAFBFF] text-[#7A8398] hover:text-[#1E2135]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="w-48">
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                options={[
                  { label: 'Sort: Best Match', value: 'match' },
                  { label: 'Price: Low to High', value: 'price_asc' },
                  { label: 'Price: High to Low', value: 'price_desc' },
                  { label: 'Highest Rating', value: 'rating' },
                ]}
              />
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="flex items-center justify-between">
        <Badge tone="indigo">
          {loading ? 'Searching...' : `${products.length} result(s)`}
        </Badge>
      </div>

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
          title="Search failed"
          description={error}
          action={
            <Button
              size="sm"
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => void runSearch(query, category, maxPrice, sortBy)}
            >
              Retry
            </Button>
          }
        />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-5 w-5" />}
          title="No products matched"
          description="Try broadening your search terms or increasing your maximum budget."
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setQuery('')
                setCategory('All')
                setMaxPrice('')
                setSearchParams(new URLSearchParams())
              }}
            >
              Clear Search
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
              onCompare={(p) =>
                navigate(`/compare?prod1=${encodeURIComponent(p.name)}`)
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
