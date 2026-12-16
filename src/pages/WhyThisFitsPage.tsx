import { AlertCircle, ArrowLeft, CheckCircle2, MinusCircle, Scale, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  DashboardSkeleton,
  EmptyState,
  Input,
  MatchBadge,
} from '../components'
import { catalogService, extractApiError, type WhyThisFitsResponse } from '../services'

export function WhyThisFitsPage() {
  const { id = '' } = useParams()
  const decodedId = decodeURIComponent(id)
  const navigate = useNavigate()

  const [budgetInput, setBudgetInput] = useState('25000')
  const [data, setData] = useState<WhyThisFitsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadAnalysis = useCallback(
    async (budgetVal?: number) => {
      setLoading(true)
      setError(null)
      try {
        const res = await catalogService.whyThisFits(decodedId, budgetVal)
        setData(res)
      } catch (err) {
        setError(extractApiError(err, 'Unable to compute fit analysis.'))
      } finally {
        setLoading(false)
      }
    },
    [decodedId],
  )

  useEffect(() => {
    void loadAnalysis(25000)
  }, [loadAnalysis])

  const handleBudgetSubmit = (event: FormEvent) => {
    event.preventDefault()
    const num = Number(budgetInput)
    void loadAnalysis(Number.isFinite(num) && num > 0 ? num : undefined)
  }

  if (loading && !data) return <DashboardSkeleton />

  if (error || !data) {
    return (
      <EmptyState
        icon={<AlertCircle className="h-5 w-5 text-rose-600" />}
        title="Analysis unavailable"
        description={error ?? 'Could not load AI fit reasoning.'}
        action={
          <Button size="sm" onClick={() => navigate(-1)}>
            Go Back
          </Button>
        }
      />
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5050F0] hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Product
      </button>

      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
              <Sparkles className="h-3.5 w-3.5" />
              AI Fit Reasoning
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-[#1E2135]">
              {data.product.name}
            </h1>
            <p className="mt-0.5 text-xs text-[#7A8398]">
              {data.product.brand} · {data.product.price} · Value {data.product.value_score}/10
            </p>
          </div>
          <MatchBadge percentage={data.product.match_percentage} />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Test Against Your Budget" subtitle="Adjust your target budget to recalculate budget fit" />
        <CardBody>
          <form onSubmit={handleBudgetSubmit} className="flex flex-wrap items-end gap-3">
            <div className="w-56">
              <Input
                label="Your Target Budget (₹)"
                type="number"
                min={500}
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
              />
            </div>
            <Button type="submit" loading={loading}>
              Recalculate Fit
            </Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={data.ai_fit_reasons.headline} />
        <CardBody className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Budget Fit', text: data.ai_fit_reasons.budget_fit },
            { label: 'Use-Case Fit', text: data.ai_fit_reasons.use_case_fit },
            { label: 'Daily Routine Fit', text: data.ai_fit_reasons.routine_fit },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5050F0]">
                {item.label}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#1E2135]">{item.text}</p>
            </div>
          ))}
        </CardBody>
      </Card>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader title="Key Strengths" />
          <CardBody className="space-y-2.5">
            {data.pros.map((pro) => (
              <div key={pro} className="flex items-start gap-2.5 text-xs text-[#1E2135]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]" />
                <span>{pro}</span>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Trade-Offs to Note" />
          <CardBody className="space-y-2.5">
            {data.cons.map((con) => (
              <div key={con} className="flex items-start gap-2.5 text-xs text-[#7A8398]">
                <MinusCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span>{con}</span>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      {data.alternative_product ? (
        <Card>
          <CardHeader title="Top Category Alternative" />
          <CardBody className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#1E2135]">
                {data.alternative_product.name}
              </p>
              <p className="text-xs text-[#7A8398]">
                {data.alternative_product.brand} · {data.alternative_product.price_text} ·{' '}
                {data.alternative_product.match_percentage}% match
              </p>
            </div>
            <div className="flex gap-2">
              <Link to={`/product/${encodeURIComponent(data.alternative_product.id)}`}>
                <Button size="sm" variant="secondary">
                  View Alternative
                </Button>
              </Link>
              <Link
                to={`/compare?prod1=${encodeURIComponent(data.product.name)}&prod2=${encodeURIComponent(data.alternative_product.name)}`}
              >
                <Button size="sm" leftIcon={<Scale className="h-3.5 w-3.5" />}>
                  Compare Both
                </Button>
              </Link>
            </div>
          </CardBody>
        </Card>
      ) : null}
    </div>
  )
}
