import { Card, CardBody, CardHeader } from '../ui'
import type { ApiCategory } from '../../types'

interface CategoryDistributionChartProps {
  categories: ApiCategory[]
  selectedCategory: string
  onSelectCategory: (category: string) => void
}

export function CategoryDistributionChart({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryDistributionChartProps) {
  const maxCount = Math.max(
    1,
    ...categories.map((cat) => cat.product_count ?? 0),
  )

  return (
    <Card>
      <CardHeader
        title="Catalog Distribution"
        subtitle="Live product counts per category in smart_cart (click to filter)"
      />
      <CardBody className="space-y-3.5">
        {categories.map((cat) => {
          const count = cat.product_count ?? 0
          const widthPct = Math.max(6, Math.round((count / maxCount) * 100))
          const isSelected = selectedCategory === cat.name
          return (
            <button
              key={cat.name}
              type="button"
              onClick={() =>
                onSelectCategory(isSelected ? 'All' : cat.name)
              }
              className={`block w-full rounded-xl p-2 text-left transition-colors cursor-pointer ${
                isSelected ? 'bg-[#EEF0FF]/70' : 'hover:bg-[#FAFBFF]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span
                  className={`font-semibold ${
                    isSelected ? 'text-[#5050F0]' : 'text-[#1E2135]'
                  }`}
                >
                  {cat.name}
                </span>
                <span className="font-bold text-[#7A8398]">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#ECEFF8]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isSelected ? 'bg-[#5050F0]' : 'bg-[#14B8A6]'
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </button>
          )
        })}
      </CardBody>
    </Card>
  )
}
