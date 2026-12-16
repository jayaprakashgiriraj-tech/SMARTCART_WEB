import {
  AlertCircle,
  ArrowRight,
  Bell,
  BookmarkCheck,
  Heart,
  Layers,
  LogIn,
  PackageSearch,
  RefreshCw,
  Scale,
  Search,
  ShoppingCart,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  DashboardSkeleton,
  DataTable,
  DecisionBadge,
  EmptyState,
  MatchBadge,
  ProductCard,
  ProductCardSkeleton,
  StatusCard,
  StockBadge,
  type DataTableColumn,
} from '../components'
import { CategoryDistributionChart } from '../components/dashboard/CategoryDistributionChart'
import { useAuth, useDashboardData, useToast } from '../hooks'
import type { ApiProduct, PriceAlertItem, SavedComparisonItem } from '../types'
import { formatINR } from '../utilities'

type ActivityTab = 'catalog' | 'comparisons' | 'alerts'

export function HomePage() {
  const { user, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedSubcategory, setSelectedSubcategory] = useState('All')
  const [searchInput, setSearchInput] = useState('')
  const [activityTab, setActivityTab] = useState<ActivityTab>('catalog')

  const {
    loading,
    productsLoading,
    error,
    homeStats,
    categories,
    products,
    topPick,
    cart,
    wishlist,
    savedComparisons,
    alerts,
    preferences,
    reload,
    toggleWishlist,
  } = useDashboardData(selectedCategory, selectedSubcategory)

  const wishlistedIds = useMemo(
    () => new Set(wishlist.map((item) => item.id)),
    [wishlist],
  )

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.name === selectedCategory),
    [categories, selectedCategory],
  )

  const subcategories = activeCategoryObj?.subcategories ?? []

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setSelectedSubcategory('All')
  }

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault()
    const q = searchInput.trim()
    navigate(
      q
        ? `/search?query=${encodeURIComponent(q)}&category=${encodeURIComponent(selectedCategory)}`
        : `/search?category=${encodeURIComponent(selectedCategory)}`,
    )
  }

  const handleWishlistClick = async (product: ApiProduct) => {
    if (!isAuthenticated) {
      notify({
        title: 'Sign in required',
        message: 'Sign in to save items to your synced wishlist.',
        tone: 'info',
      })
      navigate('/login')
      return
    }
    try {
      const res = await toggleWishlist(product.id)
      if (res) {
        notify({
          title: res.is_wishlisted ? 'Added to wishlist' : 'Removed from wishlist',
          message: product.name,
          tone: 'success',
        })
      }
    } catch {
      notify({
        title: 'Wishlist update failed',
        message: 'Please try again.',
        tone: 'error',
      })
    }
  }

  const productColumns: DataTableColumn<ApiProduct>[] = [
    {
      key: 'name',
      header: 'Product',
      render: (row) => (
        <Link
          to={`/product/${encodeURIComponent(row.id)}`}
          className="font-semibold text-[#1E2135] hover:text-[#5050F0]"
        >
          {row.name}
        </Link>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <span className="text-xs text-[#7A8398]">{row.category_name}</span>,
    },
    {
      key: 'price',
      header: 'Price',
      render: (row) => (
        <span className="font-bold text-[#1E2135]">{formatINR(row.numeric_price)}</span>
      ),
    },
    {
      key: 'match',
      header: 'Match',
      render: (row) => <MatchBadge percentage={row.match_percentage} />,
    },
    {
      key: 'verdict',
      header: 'Verdict',
      render: (row) => <DecisionBadge tag={row.decision_tag} />,
    },
    {
      key: 'stock',
      header: 'Availability',
      align: 'right',
      render: (row) => <StockBadge available={row.is_available ?? row.stock_quantity > 0} />,
    },
  ]

  const comparisonColumns: DataTableColumn<SavedComparisonItem>[] = [
    {
      key: 'title',
      header: 'Comparison',
      render: (row) => (
        <Link
          to={`/compare?prod1=${encodeURIComponent(row.p1_name)}&prod2=${encodeURIComponent(row.p2_name)}`}
          className="font-semibold text-[#1E2135] hover:text-[#5050F0]"
        >
          {row.p1_name} vs {row.p2_name}
        </Link>
      ),
    },
    {
      key: 'winner',
      header: 'Winner',
      render: (row) => <Badge tone="teal">{row.winner_name ?? 'Tie'}</Badge>,
    },
    {
      key: 'summary',
      header: 'Summary',
      render: (row) => (
        <span className="text-xs text-[#7A8398] line-clamp-1">{row.summary}</span>
      ),
    },
  ]

  const alertColumns: DataTableColumn<PriceAlertItem>[] = [
    {
      key: 'product',
      header: 'Product',
      render: (row) => (
        <Link
          to={`/price-tracking/${encodeURIComponent(row.product_id)}`}
          className="font-semibold text-[#1E2135] hover:text-[#5050F0]"
        >
          {row.product_name}
        </Link>
      ),
    },
    {
      key: 'current',
      header: 'Current Price',
      render: (row) => (
        <span className="font-semibold text-[#1E2135]">
          {formatINR(row.current_catalog_price)}
        </span>
      ),
    },
    {
      key: 'target',
      header: 'Target Alert',
      align: 'right',
      render: (row) => (
        <Badge tone="indigo">{formatINR(row.target_price)}</Badge>
      ),
    },
  ]

  if (loading && !homeStats) {
    return <DashboardSkeleton />
  }

  if (error && !homeStats) {
    return (
      <Card className="p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-[#1E2135]">
          Unable to load dashboard
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#7A8398]">{error}</p>
        <div className="mt-5 flex justify-center">
          <Button
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={() => void reload()}
          >
            Retry
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero & AI Need Search */}
      <Card>
        <CardBody className="space-y-5 p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
                {homeStats?.app_title ?? 'SmartCart AI'} · {homeStats?.tagline ?? 'Shop Smarter. Buy Better.'}
              </p>
              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#1E2135] sm:text-3xl">
                {isAuthenticated && user
                  ? `Hey ${user.name.split(' ')[0]}, what are you looking for today?`
                  : 'Hey there! What are you looking for?'}
              </h1>
            </div>

            {isAuthenticated && preferences ? (
              <Link to="/preferences">
                <Badge tone="indigo">
                  Budget target: {formatINR(preferences.audio_budget)}
                </Badge>
              </Link>
            ) : (
              <Link to="/login">
                <Button size="sm" variant="secondary" leftIcon={<LogIn className="h-3.5 w-3.5" />}>
                  Sign in to sync
                </Button>
              </Link>
            )}
          </div>

          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Sparkles className="pointer-events-none absolute left-4 h-4 w-4 text-[#5050F0]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={
                homeStats?.search_prompt_suggestion ??
                'Try "Best phone under ₹25,000 with a good camera"'
              }
              className="h-12 w-full rounded-2xl border border-[#D0D7FF] bg-[#FAFBFF] pl-11 pr-28 text-sm text-[#1E2135] placeholder:text-[#A0A7B8] transition-colors focus:border-[#5050F0] focus:bg-white focus:outline-none"
            />
            <Button
              type="submit"
              size="sm"
              className="absolute right-2"
              leftIcon={<Search className="h-3.5 w-3.5" />}
            >
              Find Matches
            </Button>
          </form>

          {homeStats?.popular_searches && homeStats.popular_searches.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#7A8398]">Popular:</span>
              {homeStats.popular_searches.map((item) => (
                <button
                  key={item.text}
                  type="button"
                  onClick={() =>
                    navigate(`/search?query=${encodeURIComponent(item.text)}`)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ECEFF8] bg-[#FAFBFF] px-3 py-1 text-xs font-medium text-[#1E2135] transition-colors hover:border-[#D0D7FF] hover:text-[#5050F0] cursor-pointer"
                >
                  {item.has_trending_icon ? (
                    <TrendingUp className="h-3 w-3 text-[#5050F0]" />
                  ) : null}
                  {item.text}
                </button>
              ))}
            </div>
          ) : null}
        </CardBody>
      </Card>

      {/* Live KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatusCard
          title="Catalog Products"
          value={String(homeStats?.stats.total_products ?? 0)}
          subtitle="Live in smart_cart MySQL"
          icon={<PackageSearch className="h-5 w-5" />}
        />
        <StatusCard
          title="Categories"
          value={String(homeStats?.stats.total_categories ?? categories.length)}
          subtitle="Mobiles, Laptops, Audio, Fashion, Home"
          icon={<Layers className="h-5 w-5" />}
        />

        {isAuthenticated ? (
          <>
            <StatusCard
              title="Cart Subtotal"
              value={cart ? formatINR(cart.total_amount) : '₹0'}
              subtitle={`${cart?.total_items ?? 0} item(s) in cart`}
              icon={<ShoppingCart className="h-5 w-5" />}
            />
            <StatusCard
              title="Saved & Alerts"
              value={`${wishlist.length + savedComparisons.length + alerts.length}`}
              subtitle={`${wishlist.length} wishlist · ${savedComparisons.length} compares · ${alerts.length} alerts`}
              icon={<Bell className="h-5 w-5" />}
            />
          </>
        ) : (
          <>
            <StatusCard
              title="Top AI Match"
              value={topPick ? `${topPick.match_percentage}%` : '—'}
              subtitle={topPick?.name ?? 'Analyzing recommendations'}
              icon={<Sparkles className="h-5 w-5" />}
            />
            <StatusCard
              title="Shopper Sync"
              value="Guest Mode"
              subtitle="Sign in to track alerts, wishlist & cart"
              icon={<BookmarkCheck className="h-5 w-5" />}
            />
          </>
        )}
      </section>

      {/* Catalog Chart + Top Pick & Trending Comparison */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <CategoryDistributionChart
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategoryChange}
          />
        </div>

        <div className="grid gap-4 lg:col-span-7">
          {topPick ? (
            <Card>
              <CardHeader
                title="Top Recommended Pick"
                subtitle={`Highest match in ${selectedCategory === 'All' ? 'your catalog' : selectedCategory}`}
                action={<MatchBadge percentage={topPick.match_percentage} />}
              />
              <CardBody className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#7A8398]">
                    {topPick.brand} · {topPick.category_name}
                  </p>
                  <h3 className="text-lg font-extrabold text-[#1E2135]">
                    {topPick.name}
                  </h3>
                  {topPick.specs ? (
                    <p className="text-xs text-[#7A8398]">{topPick.specs}</p>
                  ) : null}
                  <p className="pt-1 text-base font-extrabold text-[#5050F0]">
                    {formatINR(topPick.numeric_price)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link to={`/product/${encodeURIComponent(topPick.id)}`}>
                    <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                      View Details
                    </Button>
                  </Link>
                  <Link to={`/compare?prod1=${encodeURIComponent(topPick.name)}`}>
                    <Button size="sm" variant="secondary" leftIcon={<Scale className="h-3.5 w-3.5" />}>
                      Compare
                    </Button>
                  </Link>
                </div>
              </CardBody>
            </Card>
          ) : null}

          {homeStats?.trending_comparison ? (
            <Card>
              <CardHeader
                title={homeStats.trending_comparison.title}
                subtitle={homeStats.trending_comparison.key_difference}
                action={<Badge tone="teal">Trending</Badge>}
              />
              <CardBody className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm font-bold text-[#1E2135]">
                  {homeStats.trending_comparison.product1}{' '}
                  <span className="mx-1.5 text-[#7A8398]">vs</span>{' '}
                  {homeStats.trending_comparison.product2}
                </p>
                <Link
                  to={`/compare?prod1=${encodeURIComponent(homeStats.trending_comparison.product1)}&prod2=${encodeURIComponent(homeStats.trending_comparison.product2)}`}
                >
                  <Button size="sm" variant="teal" leftIcon={<Scale className="h-3.5 w-3.5" />}>
                    Open Comparison
                  </Button>
                </Link>
              </CardBody>
            </Card>
          ) : null}
        </div>
      </section>

      {/* Category & Subcategory Product Explorer */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#1E2135]">
              Explore by Category
            </h2>
            <p className="text-xs text-[#7A8398]">
              Live products from your MySQL catalog sorted by AI match score
            </p>
          </div>
          <Link
            to={`/discover`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#5050F0] hover:underline"
          >
            Discover by need
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {['All', ...categories.map((c) => c.name)].map((catName) => {
            const active = selectedCategory === catName
            return (
              <button
                key={catName}
                type="button"
                onClick={() => handleCategoryChange(catName)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#5050F0] text-white'
                    : 'border border-[#ECEFF8] bg-white text-[#7A8398] hover:border-[#D0D7FF] hover:text-[#1E2135]'
                }`}
              >
                {catName}
              </button>
            )
          })}
        </div>

        {/* Subcategory Pills */}
        {subcategories.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {['All', ...subcategories].map((sub) => {
              const active = selectedSubcategory === sub
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSubcategory(sub)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EEF0FF] text-[#5050F0] font-semibold'
                      : 'bg-white border border-[#ECEFF8] text-[#7A8398] hover:text-[#1E2135]'
                  }`}
                >
                  {sub}
                </button>
              )
            })}
          </div>
        ) : null}

        {productsLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={<PackageSearch className="h-5 w-5" />}
            title="No products matched this filter"
            description="Try switching back to All categories or resetting the subcategory filter."
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleCategoryChange('All')}
              >
                Show All Categories
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                wishlisted={wishlistedIds.has(product.id)}
                onWishlistToggle={(p) => void handleWishlistClick(p)}
                onOpen={(p) => navigate(`/product/${encodeURIComponent(p.id)}`)}
                onCompare={(p) =>
                  navigate(`/compare?prod1=${encodeURIComponent(p.name)}`)
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Recent Activity & Catalog Overview Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#1E2135]">
              {isAuthenticated ? 'Catalog & Activity Summary' : 'Top Matched Products'}
            </h2>
            <p className="text-xs text-[#7A8398]">
              Real-time records synced from smart_cart tables
            </p>
          </div>

          {isAuthenticated ? (
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'catalog', label: `Catalog (${products.length})` },
                  { id: 'comparisons', label: `Saved Comparisons (${savedComparisons.length})` },
                  { id: 'alerts', label: `Price Alerts (${alerts.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivityTab(tab.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    activityTab === tab.id
                      ? 'bg-[#5050F0] text-white'
                      : 'border border-[#ECEFF8] bg-white text-[#7A8398] hover:text-[#1E2135]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {activityTab === 'comparisons' && isAuthenticated ? (
          <DataTable
            columns={comparisonColumns}
            rows={savedComparisons}
            rowKey={(r) => String(r.comparison_id)}
            emptyText="No saved comparisons yet. Compare two products to save your first decision."
          />
        ) : activityTab === 'alerts' && isAuthenticated ? (
          <DataTable
            columns={alertColumns}
            rows={alerts}
            rowKey={(r) => r.product_id}
            emptyText="No active target price alerts yet."
          />
        ) : (
          <DataTable
            columns={productColumns}
            rows={products}
            rowKey={(r) => r.id}
            emptyText="No products available."
            highlightRow={(r) => r.decision_tag === 'BUY'}
          />
        )}

        {isAuthenticated && wishlist.length > 0 ? (
          <div className="flex items-center justify-between rounded-2xl border border-[#ECEFF8] bg-white px-4 py-3 text-xs text-[#7A8398]">
            <span className="inline-flex items-center gap-2 font-medium text-[#1E2135]">
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
              You have {wishlist.length} item(s) in your synced wishlist.
            </span>
            <Link to="/saved" className="font-bold text-[#5050F0] hover:underline">
              Open Saved Hub
            </Link>
          </div>
        ) : null}
      </section>
    </div>
  )
}
