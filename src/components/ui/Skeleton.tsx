export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-skeleton rounded-xl ${className}`} aria-hidden="true" />
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-[20px] border border-[#ECEFF8] bg-white p-4 space-y-3">
      <Skeleton className="h-36 w-full rounded-2xl" />
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3.5 w-full" />
      <div className="flex items-center justify-between pt-2">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-9 w-24 rounded-xl" />
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="rounded-[20px] border border-[#ECEFF8] bg-white p-4 space-y-3">
      <Skeleton className="h-9 w-full" />
      {Array.from({ length: rows }).map((_, idx) => (
        <Skeleton key={idx} className="h-12 w-full" />
      ))}
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-32 w-full rounded-[20px]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </div>
    </div>
  )
}
