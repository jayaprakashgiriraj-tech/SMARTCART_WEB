import { CheckCircle2, Database, Layers, Server, Sparkles } from 'lucide-react'
import { StatusCard } from '../components'
import { useBackendHealth } from '../hooks'
import { API_BASE_URL } from '../services'

export function SetupVerificationPage() {
  const { loading, data, error } = useBackendHealth()

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ECEFF8] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#5050F0]/10 px-3 py-1 text-xs font-semibold text-[#5050F0]">
              <Sparkles className="h-3.5 w-3.5" />
              Project Foundation Ready
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#1E2135]">
              {data?.app_title ?? import.meta.env.VITE_APP_NAME ?? 'SmartCart AI'}
            </h1>
            <p className="mt-1 text-sm text-[#7A8398]">
              {data?.tagline ?? 'Shop Smarter. Buy Better.'}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#ECEFF8] bg-[#FAFBFF] px-3.5 py-2 text-xs font-medium text-[#1E2135]">
            <CheckCircle2
              className={`h-4 w-4 ${data?.success ? 'text-emerald-600' : 'text-amber-500'}`}
            />
            {loading
              ? 'Connecting to PHP backend...'
              : data?.success
                ? 'Connected to PHP + MySQL backend'
                : `Backend check: ${error ?? 'Unavailable'}`}
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatusCard
          title="Backend Proxy"
          value={API_BASE_URL}
          subtitle={import.meta.env.VITE_PHP_BACKEND_URL}
          icon={<Server className="h-5 w-5" />}
        />
        <StatusCard
          title="Catalog Products"
          value={loading ? '...' : String(data?.stats.total_products ?? 0)}
          subtitle="Live from smart_cart MySQL"
          icon={<Database className="h-5 w-5" />}
        />
        <StatusCard
          title="Categories"
          value={loading ? '...' : String(data?.stats.total_categories ?? 0)}
          subtitle={
            data?.categories?.map((cat) => cat.name).join(' · ') ?? 'Loading...'
          }
          icon={<Layers className="h-5 w-5" />}
        />
      </section>
    </div>
  )
}
