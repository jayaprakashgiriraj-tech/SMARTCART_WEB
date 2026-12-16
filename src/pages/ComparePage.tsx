import { AlertCircle, ArrowRight, Bookmark, Scale, Sparkles, Trophy } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  DashboardSkeleton,
  DataTable,
  EmptyState,
  MatchBadge,
  Select,
  type DataTableColumn,
} from '../components'
import { useAuth, useToast } from '../hooks'
import {
  catalogService,
  extractApiError,
  userActionsService,
  type AiCompareMatrixRow,
  type AiCompareResponse,
} from '../services'
import type { ApiProduct } from '../types'

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const initialP1 = searchParams.get('prod1') || 'Samsung Galaxy S23'
  const initialP2 = searchParams.get('prod2') || 'Apple iPhone 15'

  const [prod1, setProd1] = useState(initialP1)
  const [prod2, setProd2] = useState(initialP2)
  const [catalog, setCatalog] = useState<ApiProduct[]>([])
  const [comparison, setComparison] = useState<AiCompareResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    catalogService
      .listAllProducts(100)
      .then(setCatalog)
      .catch(() => {})
  }, [])

  const loadComparison = useCallback(async (p1: string, p2: string) => {
    setLoading(true)
    setError(null)
    try {
      const res = await catalogService.aiCompare(p1, p2)
      setComparison(res)
    } catch (err) {
      setError(extractApiError(err, 'Could not compare these products.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const p1 = searchParams.get('prod1') || 'Samsung Galaxy S23'
    const p2 = searchParams.get('prod2') || 'Apple iPhone 15'
    setProd1(p1)
    setProd2(p2)
    void loadComparison(p1, p2)
  }, [searchParams, loadComparison])

  const handleCompareUpdate = (nextP1: string, nextP2: string) => {
    setProd1(nextP1)
    setProd2(nextP2)
    setSearchParams({ prod1: nextP1, prod2: nextP2 })
  }

  const handleSaveComparison = async () => {
    if (!comparison) return
    if (!isAuthenticated || !user?.id) {
      notify({ title: 'Sign in required', message: 'Sign in to save comparisons.', tone: 'info' })
      navigate('/login')
      return
    }
    setSaving(true)
    try {
      const res = await userActionsService.saveComparison({
        user_id: user.id,
        prod1: comparison.product1.id,
        prod2: comparison.product2.id,
        title: `${comparison.product1.name} vs ${comparison.product2.name}`,
      })
      notify({ title: 'Comparison Saved', message: res.summary, tone: 'success' })
    } catch (err) {
      notify({ title: 'Save failed', message: extractApiError(err), tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const options = catalog.map((item) => ({
    label: `${item.name} (${item.price_text})`,
    value: item.name,
  }))

  const columns: DataTableColumn<AiCompareMatrixRow>[] = [
    {
      key: 'label',
      header: 'Specification',
      render: (row) => <span className="font-semibold text-[#1E2135]">{row.label}</span>,
    },
    {
      key: 'v1',
      header: comparison?.product1.name ?? prod1,
      render: (row) => (
        <span className={row.winner_column === 1 ? 'font-bold text-[#5050F0]' : 'text-[#7A8398]'}>
          {row.value1}
        </span>
      ),
    },
    {
      key: 'v2',
      header: comparison?.product2.name ?? prod2,
      render: (row) => (
        <span className={row.winner_column === 2 ? 'font-bold text-[#14B8A6]' : 'text-[#7A8398]'}>
          {row.value2}
        </span>
      ),
    },
    {
      key: 'edge',
      header: 'Edge',
      align: 'right',
      render: (row) => (
        <Badge
          tone={
            row.winner_column === 1
              ? 'indigo'
              : row.winner_column === 2
                ? 'teal'
                : 'neutral'
          }
        >
          {row.winner_column === 1
            ? comparison?.product1.brand ?? 'Product 1'
            : row.winner_column === 2
              ? comparison?.product2.brand ?? 'Product 2'
              : 'Even'}
        </Badge>
      ),
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
            <Scale className="h-3.5 w-3.5" />
            Smart Comparison
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E2135]">
            Side-by-Side Comparison
          </h1>
        </div>

        {comparison ? (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              loading={saving}
              leftIcon={<Bookmark className="h-3.5 w-3.5" />}
              onClick={() => void handleSaveComparison()}
            >
              Save Decision
            </Button>
            <Link
              to={`/compare/summary?prod1=${encodeURIComponent(comparison.product1.name)}&prod2=${encodeURIComponent(comparison.product2.name)}`}
            >
              <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Smarter Choice Summary
              </Button>
            </Link>
          </div>
        ) : null}
      </div>

      {/* Product Selectors */}
      <Card>
        <CardBody className="grid gap-4 p-5 sm:grid-cols-2">
          <Select
            label="Product 1"
            value={prod1}
            onChange={(e) => handleCompareUpdate(e.target.value, prod2)}
            options={
              options.some((o) => o.value === prod1)
                ? options
                : [{ label: prod1, value: prod1 }, ...options]
            }
          />
          <Select
            label="Product 2"
            value={prod2}
            onChange={(e) => handleCompareUpdate(prod1, e.target.value)}
            options={
              options.some((o) => o.value === prod2)
                ? options
                : [{ label: prod2, value: prod2 }, ...options]
            }
          />
        </CardBody>
      </Card>

      {loading ? (
        <DashboardSkeleton />
      ) : error || !comparison ? (
        <EmptyState
          icon={<AlertCircle className="h-5 w-5 text-rose-600" />}
          title="Comparison unavailable"
          description={error ?? 'Select two valid products from the catalog.'}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {[comparison.product1, comparison.product2].map((p, idx) => {
              const isWinner = comparison.winner.id === p.id
              return (
                <Card key={p.id} className={isWinner ? 'border-[#14B8A6]' : ''}>
                  <CardBody className="flex items-center justify-between gap-4 p-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge tone={idx === 0 ? 'indigo' : 'teal'}>
                          Option {idx + 1}
                        </Badge>
                        {isWinner ? (
                          <Badge tone="teal">
                            <Trophy className="h-3 w-3" />
                            Winner
                          </Badge>
                        ) : null}
                      </div>
                      <Link
                        to={`/product/${encodeURIComponent(p.id)}`}
                        className="mt-2 block text-base font-extrabold text-[#1E2135] hover:text-[#5050F0]"
                      >
                        {p.name}
                      </Link>
                      <p className="mt-0.5 text-sm font-bold text-[#5050F0]">{p.price}</p>
                    </div>
                    <MatchBadge percentage={p.match_percentage} />
                  </CardBody>
                </Card>
              )
            })}
          </div>

          <Card>
            <CardHeader
              title="AI Verdict"
              subtitle={`Recommended: ${comparison.winner.name}`}
              action={<Sparkles className="h-4 w-4 text-[#5050F0]" />}
            />
            <CardBody>
              <p className="text-sm leading-relaxed text-[#1E2135]">{comparison.ai_summary}</p>
            </CardBody>
          </Card>

          <DataTable
            columns={columns}
            rows={comparison.comparison_matrix}
            rowKey={(r) => r.label}
            highlightRow={(r) => r.is_highlighted}
          />
        </>
      )}
    </div>
  )
}
