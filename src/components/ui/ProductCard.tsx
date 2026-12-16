import { useEffect, useState } from 'react'
import { Heart, Scale, ShoppingCart, Star } from 'lucide-react'
import { catalogService } from '../../services/catalogService'
import { evaluateDatasetComparison, type EvaluatedDatasetComparison } from '../product/AmazonFlipkartCompareCard'
import { formatINR } from '../../utilities'
import type { ApiProduct } from '../../types'
import { DecisionBadge, MatchBadge, StockBadge } from './Badge'
import { Card } from './Card'

interface ProductCardProps {
  product: ApiProduct
  onOpen?: (product: ApiProduct) => void
  onCompare?: (product: ApiProduct) => void
  onWishlistToggle?: (product: ApiProduct) => void
  wishlisted?: boolean
}

export function ProductCard({
  product,
  onOpen,
  onCompare,
  onWishlistToggle,
  wishlisted = false,
}: ProductCardProps) {
  const isAvailable = product.is_available ?? product.stock_quantity > 0
  const [comparison, setComparison] = useState<EvaluatedDatasetComparison | null>(null)
  const [priceLoading, setPriceLoading] = useState(true)

  useEffect(() => {
    let active = true
    setPriceLoading(true)
    catalogService
      .compareDatasetPrices(product.id, 'dataset')
      .then((res) => {
        if (active) setComparison(evaluateDatasetComparison(res))
      })
      .catch(() => {
        if (active) setComparison(evaluateDatasetComparison(null))
      })
      .finally(() => {
        if (active) setPriceLoading(false)
      })
    return () => {
      active = false
    }
  }, [product.id])

  return (
    <Card interactive className="flex flex-col overflow-hidden">
      <div
        onClick={() => onOpen?.(product)}
        className="relative flex h-44 cursor-pointer items-center justify-center bg-[#F8FAFC] p-4 border-b border-[#ECEFF8]"
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full max-w-full object-contain transition-transform duration-200 hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF0FF] text-[#5050F0]">
            <ShoppingCart className="h-7 w-7" />
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <MatchBadge percentage={product.match_percentage} />
          <DecisionBadge tag={product.decision_tag} />
        </div>

        {onWishlistToggle ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onWishlistToggle(product)
            }}
            aria-label="Toggle wishlist"
            className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#ECEFF8] bg-white shadow-xs transition-colors cursor-pointer ${
              wishlisted
                ? 'text-rose-500'
                : 'text-[#7A8398] hover:text-rose-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#7A8398]">
          <span className="font-semibold uppercase tracking-wider">
            {product.brand} · {product.category_name}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#1E2135]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.rating}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpen?.(product)}
          className="mt-1.5 text-left text-sm font-bold leading-snug text-[#1E2135] line-clamp-2 hover:text-[#5050F0] cursor-pointer"
        >
          {product.name}
        </button>

        {product.specs ? (
          <p className="mt-1 text-xs text-[#7A8398] line-clamp-2">{product.specs}</p>
        ) : null}

        {/* Async Marketplace Price Pill (Android QuickStoreComparisonPill parity) */}
        <div className="mt-3 rounded-xl border border-[#ECEFF8] bg-[#F8FAFC] px-2.5 py-2 text-[11px]">
          {priceLoading ? (
            <span className="text-[#7A8398]">Checking Amazon &amp; Flipkart...</span>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 font-semibold">
                <span
                  className={
                    comparison?.amazon.available && comparison.amazon.price
                      ? 'text-[#B45309]'
                      : 'text-[#94A3B8]'
                  }
                >
                  Amz{' '}
                  {comparison?.amazon.available && comparison.amazon.price
                    ? comparison.amazon.formattedPrice
                    : 'Unavailable'}
                </span>
                <span className="text-[#CBD5E1]">·</span>
                <span
                  className={
                    comparison?.flipkart.available && comparison.flipkart.price
                      ? 'text-[#1D4ED8]'
                      : 'text-[#94A3B8]'
                  }
                >
                  Flp{' '}
                  {comparison?.flipkart.available && comparison.flipkart.price
                    ? comparison.flipkart.formattedPrice
                    : 'Unavailable'}
                </span>
              </div>
              {(comparison?.amazon.isStale || comparison?.flipkart.isStale) &&
              (comparison?.amazon.available || comparison?.flipkart.available) ? (
                <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                  Outdated
                </span>
              ) : null}
            </div>
          )}
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            <p className="text-lg font-extrabold tracking-tight text-[#1E2135]">
              {formatINR(product.numeric_price)}
            </p>
            <div className="mt-1">
              <StockBadge available={isAvailable} />
            </div>
          </div>

          {onCompare ? (
            <button
              type="button"
              onClick={() => onCompare(product)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E6F5] bg-white px-3 py-2 text-xs font-semibold text-[#5050F0] transition-colors hover:border-[#D0D7FF] hover:bg-[#FAFBFF] cursor-pointer"
            >
              <Scale className="h-3.5 w-3.5" />
              Compare
            </button>
          ) : null}
        </div>
      </div>
    </Card>
  )
}
