import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Heart,
  LineChart,
  MessageSquareText,
  Scale,
  ShoppingCart,
  Sparkles,
  Star,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AmazonFlipkartCompareCard,
  Button,
  Card,
  CardBody,
  CardHeader,
  DashboardSkeleton,
  DecisionBadge,
  EmptyState,
  MatchBadge,
  StockBadge,
} from '../components'
import { useAuth, useToast } from '../hooks'
import {
  catalogService,
  extractApiError,
  userActionsService,
  type DatasetComparePricesResponse,
  type ProductDetailResponse,
} from '../services'
import { formatINR } from '../utilities'

export function ProductDetailPage() {
  const { id = '' } = useParams()
  const decodedId = decodeURIComponent(id)
  const { user, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [detail, setDetail] = useState<ProductDetailResponse['product'] | null>(null)
  const [datasetComparison, setDatasetComparison] =
    useState<DatasetComparePricesResponse | null>(null)
  const [comparisonLoading, setComparisonLoading] = useState(false)
  const [comparisonError, setComparisonError] = useState<string | null>(null)
  const [wishlisted, setWishlisted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [addingCart, setAddingCart] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadDatasetComparison = useCallback(async (productId: string) => {
    setComparisonLoading(true)
    setComparisonError(null)
    try {
      const storeRes = await catalogService.compareDatasetPrices(productId, 'dataset')
      setDatasetComparison(storeRes)
    } catch (err) {
      setDatasetComparison(null)
      setComparisonError(
        extractApiError(err, 'Could not load Amazon & Flipkart dataset comparison.'),
      )
    } finally {
      setComparisonLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError(null)
      setDatasetComparison(null)
      setComparisonError(null)
      try {
        let res: ProductDetailResponse
        try {
          res = await catalogService.getProductDetail(decodedId)
        } catch {
          res = await catalogService.getProductDetailByName(decodedId)
        }
        if (!active) return
        setDetail(res.product)

        void loadDatasetComparison(res.product.id)

        if (isAuthenticated && user?.id) {
          const wishRes = await userActionsService.getWishlist(user.id).catch(() => null)
          if (active && wishRes) {
            setWishlisted(wishRes.wishlist.some((w) => w.id === res.product.id))
          }
        }
      } catch (err) {
        if (active) setError(extractApiError(err, 'Product not found.'))
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [decodedId, isAuthenticated, loadDatasetComparison, user?.id])

  const handleAddToCart = async () => {
    if (!detail) return
    if (!isAuthenticated || !user?.id) {
      notify({ title: 'Sign in required', message: 'Sign in to add items to your cart.', tone: 'info' })
      navigate('/login')
      return
    }
    setAddingCart(true)
    try {
      const res = await userActionsService.addToCart(user.id, detail.id, 1)
      notify({ title: 'Added to Cart', message: res.message, tone: 'success' })
    } catch (err) {
      notify({ title: 'Cart error', message: extractApiError(err), tone: 'error' })
    } finally {
      setAddingCart(false)
    }
  }

  const handleToggleWishlist = async () => {
    if (!detail) return
    if (!isAuthenticated || !user?.id) {
      notify({ title: 'Sign in required', message: 'Sign in to save to wishlist.', tone: 'info' })
      navigate('/login')
      return
    }
    try {
      const res = await userActionsService.toggleWishlist(user.id, detail.id)
      setWishlisted(res.is_wishlisted)
      notify({
        title: res.is_wishlisted ? 'Saved to Wishlist' : 'Removed from Wishlist',
        message: detail.name,
        tone: 'success',
      })
    } catch (err) {
      notify({ title: 'Wishlist error', message: extractApiError(err), tone: 'error' })
    }
  }

  if (loading) return <DashboardSkeleton />

  if (error || !detail) {
    return (
      <EmptyState
        icon={<AlertCircle className="h-5 w-5 text-rose-600" />}
        title="Product unavailable"
        description={error ?? 'Could not find this product in smart_cart.'}
        action={
          <Button size="sm" onClick={() => navigate('/')}>
            Back to Dashboard
          </Button>
        }
      />
    )
  }

  const isAvailable = detail.is_available ?? detail.stock_quantity > 0
  const specPairs = [
    { label: 'Category', value: `${detail.category_name} · ${detail.subcategory}` },
    { label: 'Key Specs', value: detail.specs || 'N/A' },
    { label: 'Battery', value: detail.battery || 'N/A' },
    { label: 'Call / Mic', value: detail.call_mic || 'N/A' },
    { label: 'Weight', value: detail.weight || 'N/A' },
    { label: 'Multipoint', value: detail.multipoint || 'N/A' },
    { label: 'Active NC', value: detail.active_nc || 'N/A' },
    { label: 'Warranty', value: detail.warranty || '1 year' },
    { label: 'Value Score', value: `${detail.value_score} / 10` },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5050F0] hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      {/* Main Overview Card */}
      <Card>
        <CardBody className="grid gap-8 p-6 lg:grid-cols-12">
          <div className="flex items-center justify-center rounded-2xl border border-[#ECEFF8] bg-[#F8FAFC] p-6 lg:col-span-5 min-h-[260px]">
            {detail.image_url ? (
              <img
                src={detail.image_url}
                alt={detail.name}
                className="max-h-72 w-auto object-contain"
              />
            ) : (
              <ShoppingCart className="h-14 w-14 text-[#5050F0]" />
            )}
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <MatchBadge percentage={detail.match_percentage} />
              <DecisionBadge tag={detail.decision_tag} />
              <StockBadge available={isAvailable} />
              <span className="inline-flex items-center gap-1 rounded-full border border-[#ECEFF8] bg-[#FAFBFF] px-2.5 py-0.5 text-xs font-semibold text-[#1E2135]">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {detail.rating} ({detail.review_count.toLocaleString('en-IN')})
              </span>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#7A8398]">
                {detail.brand} · {detail.subcategory}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E2135]">
                {detail.name}
              </h1>
              <p className="mt-2 text-3xl font-extrabold text-[#5050F0]">
                {formatINR(detail.numeric_price)}
              </p>
            </div>

            {detail.description ? (
              <p className="text-sm leading-relaxed text-[#7A8398]">{detail.description}</p>
            ) : null}

            {detail.best_for ? (
              <div className="rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] px-4 py-3 text-xs">
                <span className="font-bold text-[#1E2135]">Best for: </span>
                <span className="text-[#7A8398]">{detail.best_for}</span>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2.5">
              <Button
                loading={addingCart}
                disabled={!isAvailable}
                leftIcon={<ShoppingCart className="h-4 w-4" />}
                onClick={() => void handleAddToCart()}
              >
                {isAvailable ? 'Add to Cart' : 'Unavailable'}
              </Button>
              <Button
                variant="secondary"
                leftIcon={<Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />}
                onClick={() => void handleToggleWishlist()}
              >
                {wishlisted ? 'Wishlisted' : 'Wishlist'}
              </Button>
              <Link to={`/compare?prod1=${encodeURIComponent(detail.name)}`}>
                <Button variant="secondary" leftIcon={<Scale className="h-4 w-4" />}>
                  Compare
                </Button>
              </Link>
              <Link to={`/price-tracking/${encodeURIComponent(detail.id)}`}>
                <Button variant="teal" leftIcon={<Bell className="h-4 w-4" />}>
                  Track Price
                </Button>
              </Link>
            </div>

            {/* AI Deep-Dive Shortcuts */}
            <div className="flex flex-wrap gap-2 border-t border-[#ECEFF8] pt-4">
              <Link to={`/product/${encodeURIComponent(detail.id)}/why-this-fits`}>
                <Button size="sm" variant="ghost" leftIcon={<Sparkles className="h-3.5 w-3.5 text-[#5050F0]" />}>
                  Why This Fits You
                </Button>
              </Link>
              <Link to={`/product/${encodeURIComponent(detail.id)}/reviews`}>
                <Button size="sm" variant="ghost" leftIcon={<MessageSquareText className="h-3.5 w-3.5 text-[#5050F0]" />}>
                  AI Review Analyzer
                </Button>
              </Link>
              <Link to={`/price-tracking/${encodeURIComponent(detail.id)}`}>
                <Button size="sm" variant="ghost" leftIcon={<LineChart className="h-3.5 w-3.5 text-[#14B8A6]" />}>
                  Price History
                </Button>
              </Link>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Store Comparison + Full Specs */}
      <div className="grid gap-6 lg:grid-cols-12">
        <AmazonFlipkartCompareCard
          data={datasetComparison}
          loading={comparisonLoading}
          error={comparisonError}
          onRetry={() => {
            if (detail?.id) void loadDatasetComparison(detail.id)
          }}
        />

        <Card className="lg:col-span-6">
          <CardHeader title="Technical Specifications" subtitle="Catalog attributes from smart_cart" />
          <CardBody>
            <dl className="divide-y divide-[#ECEFF8] text-xs">
              {specPairs.map((spec) => (
                <div key={spec.label} className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-[#7A8398]">{spec.label}</dt>
                  <dd className="text-right font-semibold text-[#1E2135]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>
      </div>

      {/* Similar Products */}
      {detail.similar_products && detail.similar_products.length > 0 ? (
        <Card>
          <CardHeader title="Similar Alternatives" subtitle={`More top picks in ${detail.category_name}`} />
          <CardBody>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {detail.similar_products.map((sim) => (
                <Link
                  key={sim.id}
                  to={`/product/${encodeURIComponent(sim.id)}`}
                  className="rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-4 transition-colors hover:border-[#D0D7FF]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase text-[#7A8398]">
                      {sim.brand}
                    </span>
                    <MatchBadge percentage={sim.match_percentage} />
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-[#1E2135] line-clamp-1">
                    {sim.name}
                  </p>
                  <p className="mt-1 text-xs font-extrabold text-[#5050F0]">
                    {sim.price_text}
                  </p>
                </Link>
              ))}
            </div>
          </CardBody>
        </Card>
      ) : null}
    </div>
  )
}
