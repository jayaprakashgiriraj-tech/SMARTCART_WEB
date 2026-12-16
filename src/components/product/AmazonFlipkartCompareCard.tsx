import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  RefreshCw,
  Store,
} from 'lucide-react'
import { Badge, Button, Card, CardBody, CardHeader } from '../ui'
import type {
  DatasetComparePricesResponse,
  DatasetStoreOffer,
  MatchConfidence,
} from '../../services'
import { formatINR } from '../../utilities'

export interface NormalizedStoreOffer {
  platform: 'amazon' | 'flipkart'
  label: string
  available: boolean
  inStock: boolean
  stockStatus: string
  price: number | null
  originalPrice: number | null
  currency: string
  formattedPrice: string
  formattedOriginalPrice: string | null
  discountPercent: string | null
  productTitle: string | null
  delivery: string | null
  offer: string | null
  rating: string | null
  ratingsCount: string | null
  buyUrl: string | null
  urlValid: boolean
  isDirectUrl: boolean
  isStale: boolean
  freshnessStatus: string | null
  lastSyncedAt: string | null
}

export interface EvaluatedDatasetComparison {
  hasData: boolean
  matchConfidence: MatchConfidence
  matchReason: string | null
  isExact: boolean
  isProbable: boolean
  isVariantMismatch: boolean
  isUnmatched: boolean
  canCompareWinner: boolean
  isTie: boolean
  cheaperStore: 'Amazon' | 'Flipkart' | null
  savings: number | null
  savingsFormatted: string | null
  verdict: string | null
  datasetUpdatedAt: string | null
  amazon: NormalizedStoreOffer
  flipkart: NormalizedStoreOffer
}

function formatCurrencyValue(amount: number, currency: string): string {
  if (currency === 'INR') {
    return formatINR(amount)
  }
  return `${currency} ${amount.toLocaleString('en-IN')}`
}

export function normalizeDatasetOffer(
  offer: DatasetStoreOffer | null | undefined,
  platform: 'amazon' | 'flipkart',
): NormalizedStoreOffer {
  const defaultLabel = platform === 'amazon' ? 'Amazon India' : 'Flipkart'
  if (!offer) {
    return {
      platform,
      label: defaultLabel,
      available: false,
      inStock: false,
      stockStatus: 'Unavailable',
      price: null,
      originalPrice: null,
      currency: 'INR',
      formattedPrice: 'Unavailable',
      formattedOriginalPrice: null,
      discountPercent: null,
      productTitle: null,
      delivery: null,
      offer: null,
      rating: null,
      ratingsCount: null,
      buyUrl: null,
      urlValid: false,
      isDirectUrl: false,
      isStale: false,
      freshnessStatus: null,
      lastSyncedAt: null,
    }
  }

  const validPrice =
    typeof offer.price === 'number' && Number.isFinite(offer.price) && offer.price > 0
      ? offer.price
      : null
  const available = Boolean(offer.available) && validPrice !== null
  const inStock = available ? Boolean(offer.in_stock) : false
  const currency = (offer.currency ?? 'INR').trim().toUpperCase() || 'INR'

  const validOriginal =
    typeof offer.original_price === 'number' &&
    Number.isFinite(offer.original_price) &&
    offer.original_price > 0 &&
    validPrice !== null &&
    offer.original_price > validPrice
      ? offer.original_price
      : null

  const rawUrl = (offer.buy_url ?? offer.product_url ?? '').trim()
  const hasHttpScheme =
    rawUrl.startsWith('https://') || rawUrl.startsWith('http://')
  const urlValid = available && Boolean(offer.url_valid) && hasHttpScheme

  const isStale = Boolean(offer.is_stale) || offer.freshness_status === 'older'
  const stockStatus = !available
    ? 'Unavailable'
    : inStock
      ? offer.stock_status?.trim() || 'In Stock'
      : offer.stock_status?.trim() || 'Out of Stock'

  return {
    platform,
    label: offer.store_name?.trim() || defaultLabel,
    available,
    inStock,
    stockStatus,
    price: validPrice,
    originalPrice: validOriginal,
    currency,
    formattedPrice:
      validPrice !== null ? formatCurrencyValue(validPrice, currency) : 'Unavailable',
    formattedOriginalPrice:
      validOriginal !== null ? formatCurrencyValue(validOriginal, currency) : null,
    discountPercent: offer.discount_percent?.trim() || null,
    productTitle: offer.product_title?.trim() || null,
    delivery: offer.delivery?.trim() || null,
    offer: offer.offer?.trim() || null,
    rating: offer.rating?.trim() || null,
    ratingsCount: offer.ratings_count?.trim() || null,
    buyUrl: urlValid ? rawUrl : null,
    urlValid,
    isDirectUrl: Boolean(offer.is_direct_url),
    isStale,
    freshnessStatus: offer.freshness_status ?? null,
    lastSyncedAt: offer.last_synced_at ?? offer.observed_at ?? null,
  }
}

export function evaluateDatasetComparison(
  data: DatasetComparePricesResponse | null | undefined,
): EvaluatedDatasetComparison {
  const rawStores = data?.stores ?? data?.comparison?.stores
  const amazon = normalizeDatasetOffer(rawStores?.amazon, 'amazon')
  const flipkart = normalizeDatasetOffer(rawStores?.flipkart, 'flipkart')

  const rawConfidence = (
    data?.match_confidence ??
    data?.comparison?.match_confidence ??
    'UNMATCHED'
  )
    .toString()
    .trim()
    .toUpperCase()

  const isExact = rawConfidence === 'EXACT'
  const isProbable = rawConfidence === 'PROBABLE'
  const isVariantMismatch = rawConfidence === 'VARIANT_MISMATCH'
  const isUnmatched = !isExact && !isProbable && !isVariantMismatch

  const backendComparisonAvailable = Boolean(
    data?.comparison_available ?? data?.comparison?.comparison_available,
  )

  const canCompareWinner =
    Boolean(data) &&
    isExact &&
    backendComparisonAvailable &&
    amazon.available &&
    flipkart.available &&
    amazon.inStock &&
    flipkart.inStock &&
    amazon.price !== null &&
    flipkart.price !== null

  let isTie = false
  let cheaperStore: 'Amazon' | 'Flipkart' | null = null
  let savings: number | null = null
  let savingsFormatted: string | null = null

  if (canCompareWinner && amazon.price !== null && flipkart.price !== null) {
    if (amazon.price === flipkart.price) {
      isTie = true
      savings = 0
    } else if (amazon.price < flipkart.price) {
      cheaperStore = 'Amazon'
      savings = flipkart.price - amazon.price
      savingsFormatted = formatCurrencyValue(savings, amazon.currency)
    } else {
      cheaperStore = 'Flipkart'
      savings = amazon.price - flipkart.price
      savingsFormatted = formatCurrencyValue(savings, flipkart.currency)
    }
  }

  const hasData = Boolean(data && (amazon.available || flipkart.available || data.status === 'success'))

  return {
    hasData,
    matchConfidence: rawConfidence,
    matchReason: data?.match_reason ?? null,
    isExact,
    isProbable,
    isVariantMismatch,
    isUnmatched,
    canCompareWinner,
    isTie,
    cheaperStore,
    savings,
    savingsFormatted,
    verdict: canCompareWinner ? data?.comparison?.verdict ?? null : null,
    datasetUpdatedAt:
      data?.dataset_updated_at ?? amazon.lastSyncedAt ?? flipkart.lastSyncedAt ?? null,
    amazon,
    flipkart,
  }
}

interface AmazonFlipkartCompareCardProps {
  data: DatasetComparePricesResponse | null
  loading: boolean
  error: string | null
  onRetry?: () => void
}

export function AmazonFlipkartCompareCard({
  data,
  loading,
  error,
  onRetry,
}: AmazonFlipkartCompareCardProps) {
  const evaluated = evaluateDatasetComparison(data)

  return (
    <Card className="lg:col-span-6">
      <CardHeader
        title="Amazon vs Flipkart Store Comparison"
        subtitle="Stored dataset prices (not live retailer prices)"
        action={<Store className="h-4 w-4 text-[#5050F0]" />}
      />
      <CardBody className="space-y-4">
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            <div className="h-12 w-full animate-pulse rounded-2xl bg-[#EEF0FF]/70" />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="h-40 animate-pulse rounded-2xl bg-[#F1F5F9]" />
              <div className="h-40 animate-pulse rounded-2xl bg-[#F1F5F9]" />
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="font-bold">Comparison service unavailable</p>
                <p className="mt-0.5 text-rose-700">{error}</p>
              </div>
            </div>
            {onRetry ? (
              <div>
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                  onClick={onRetry}
                >
                  Retry Comparison
                </Button>
              </div>
            ) : null}
          </div>
        ) : !evaluated.hasData || (!evaluated.amazon.available && !evaluated.flipkart.available) ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-4 text-xs text-[#7A8398]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5050F0]" />
            <div>
              <p className="font-bold text-[#1E2135]">Price comparison unavailable</p>
              <p className="mt-0.5">
                {data?.message ||
                  'No Amazon or Flipkart dataset prices were found for this product.'}
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Match & Winner Status Banner */}
            {evaluated.canCompareWinner && evaluated.cheaperStore && evaluated.savingsFormatted ? (
              <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-[#ECFDF5] px-4 py-3 text-xs text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-bold">
                    {evaluated.cheaperStore} is cheaper by {evaluated.savingsFormatted}
                  </p>
                  <p className="mt-0.5 text-emerald-800">
                    Exact brand, model &amp; color match verified in stored dataset.
                  </p>
                </div>
              </div>
            ) : evaluated.canCompareWinner && evaluated.isTie ? (
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#D0D7FF] bg-[#EEF0FF] px-4 py-3 text-xs text-[#1E2135]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5050F0]" />
                <div>
                  <p className="font-bold">Same Price on Both Stores</p>
                  <p className="mt-0.5 text-[#5A6478]">
                    Both Amazon and Flipkart list {evaluated.amazon.formattedPrice}.
                  </p>
                </div>
              </div>
            ) : evaluated.isProbable ? (
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-[#FFFBEB] px-4 py-3 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-bold">Probable Match — Verify Variant</p>
                  <p className="mt-0.5 text-amber-800">
                    {evaluated.matchReason ||
                      'Same model candidate, but color or variant could not be confirmed on both listings. Winner comparison is disabled.'}
                  </p>
                </div>
              </div>
            ) : evaluated.isVariantMismatch || evaluated.isUnmatched ? (
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] px-4 py-3 text-xs text-[#475569]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5050F0]" />
                <div>
                  <p className="font-bold text-[#1E2135]">
                    {evaluated.isVariantMismatch
                      ? 'Variant Mismatch — Not Compared'
                      : 'Exact Match Not Confirmed'}
                  </p>
                  <p className="mt-0.5">
                    {evaluated.matchReason ||
                      'An exact matching product across both retailers was not confirmed. Winner and savings are not calculated.'}
                  </p>
                </div>
              </div>
            ) : null}

            {/* Two-Store Cards (Always render both Amazon & Flipkart) */}
            <div className="grid gap-3 sm:grid-cols-2">
              {([evaluated.amazon, evaluated.flipkart] as const).map((store) => {
                const isWinner =
                  evaluated.canCompareWinner &&
                  ((store.platform === 'amazon' && evaluated.cheaperStore === 'Amazon') ||
                    (store.platform === 'flipkart' && evaluated.cheaperStore === 'Flipkart'))

                return (
                  <div
                    key={store.platform}
                    className={`flex flex-col justify-between rounded-2xl border p-4 ${
                      !store.available
                        ? 'border-slate-200 bg-slate-50/70 opacity-85'
                        : isWinner
                          ? 'border-[#14B8A6] bg-[#ECFDF5]/40'
                          : 'border-[#ECEFF8] bg-[#FAFBFF]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Badge tone={store.platform === 'amazon' ? 'indigo' : 'teal'}>
                          {store.label}
                        </Badge>
                        <div className="flex flex-wrap items-center gap-1">
                          {isWinner ? <Badge tone="teal">Cheapest</Badge> : null}
                          {!store.available ? (
                            <Badge tone="neutral">Unavailable</Badge>
                          ) : !store.inStock ? (
                            <Badge tone="rose">Out of Stock</Badge>
                          ) : store.isStale ? (
                            <Badge tone="amber">Outdated</Badge>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-2">
                        <p
                          className={`text-lg font-extrabold ${
                            store.available ? 'text-[#1E2135]' : 'text-slate-500'
                          }`}
                        >
                          {store.formattedPrice}
                        </p>
                        {store.formattedOriginalPrice ? (
                          <span className="text-xs text-[#7A8398] line-through">
                            {store.formattedOriginalPrice}
                          </span>
                        ) : null}
                        {store.discountPercent ? (
                          <span className="text-xs font-bold text-emerald-700">
                            {store.discountPercent}
                          </span>
                        ) : null}
                      </div>

                      {store.productTitle ? (
                        <p className="text-xs font-semibold text-[#1E2135] line-clamp-2">
                          {store.productTitle}
                        </p>
                      ) : !store.available ? (
                        <p className="text-xs text-[#7A8398]">
                          No verified {store.label} listing in stored dataset.
                        </p>
                      ) : null}

                      {store.available && !store.inStock ? (
                        <p className="text-[11px] font-semibold text-rose-700">
                          {store.stockStatus}
                        </p>
                      ) : null}

                      {store.delivery ? (
                        <p className="text-[11px] text-[#7A8398]">{store.delivery}</p>
                      ) : null}

                      {store.offer ? (
                        <p className="text-[11px] font-medium text-emerald-700">{store.offer}</p>
                      ) : null}
                    </div>

                    <div className="mt-4 pt-1">
                      {store.available && store.urlValid && store.buyUrl ? (
                        <a
                          href={store.buyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5050F0] hover:underline"
                        >
                          Visit {store.platform === 'amazon' ? 'Amazon' : 'Flipkart'}{' '}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                          {store.available ? 'Link Unavailable' : 'Unavailable'}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Freshness Footer */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[#ECEFF8] pt-3 text-[11px] text-[#7A8398]">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>
                {evaluated.amazon.isStale || evaluated.flipkart.isStale
                  ? 'Older stored price (not live)'
                  : 'Stored dataset price (not live)'}
                {evaluated.datasetUpdatedAt ? ` · DB updated: ${evaluated.datasetUpdatedAt}` : ''}
              </span>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  )
}
