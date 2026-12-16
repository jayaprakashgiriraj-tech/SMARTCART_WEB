import { AlertCircle, ArrowLeft, Bookmark, MessageSquareText, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  DashboardSkeleton,
  EmptyState,
  MatchBadge,
} from '../components'
import { useAuth, useToast } from '../hooks'
import { catalogService, extractApiError, userActionsService, type AiCompareResponse } from '../services'
import { formatINR } from '../utilities'

export function SmarterChoicePage() {
  const [searchParams] = useSearchParams()
  const { user, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const prod1 = searchParams.get('prod1') || 'JBL Tune 510BT'
  const prod2 = searchParams.get('prod2') || 'Soundcore H30i'

  const [data, setData] = useState<AiCompareResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    catalogService
      .aiCompare(prod1, prod2)
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Failed to load summary.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [prod1, prod2])

  const handleSave = async () => {
    if (!data) return
    if (!isAuthenticated || !user?.id) {
      notify({ title: 'Sign in required', message: 'Sign in to save comparisons.', tone: 'info' })
      navigate('/login')
      return
    }
    setSaving(true)
    try {
      await userActionsService.saveComparison({
        user_id: user.id,
        prod1: data.product1.id,
        prod2: data.product2.id,
        title: `${data.product1.name} vs ${data.product2.name}`,
      })
      notify({ title: 'Saved to Decisions', tone: 'success' })
      navigate('/saved')
    } catch (err) {
      notify({ title: 'Save failed', message: extractApiError(err), tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <DashboardSkeleton />

  if (error || !data) {
    return (
      <EmptyState
        icon={<AlertCircle className="h-5 w-5 text-rose-600" />}
        title="Summary unavailable"
        description={error ?? 'Could not compute smarter choice summary.'}
      />
    )
  }

  const priceDiff = Math.abs(data.product1.numeric_price - data.product2.numeric_price)

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5050F0] hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Comparison
      </button>

      <Card className="border-[#14B8A6]">
        <CardBody className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge tone="teal">
              <Trophy className="h-3.5 w-3.5" />
              Smarter Choice Winner
            </Badge>
            <Badge tone="indigo">Price gap: {formatINR(priceDiff)}</Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1E2135]">{data.winner.name}</h1>
          <p className="text-sm leading-relaxed text-[#7A8398]">{data.ai_summary}</p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Button loading={saving} leftIcon={<Bookmark className="h-4 w-4" />} onClick={() => void handleSave()}>
              Save to Decisions
            </Button>
            <Link to={`/product/${encodeURIComponent(data.winner.id)}/reviews`}>
              <Button variant="secondary" leftIcon={<MessageSquareText className="h-4 w-4" />}>
                Analyze Winner Reviews
              </Button>
            </Link>
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {[data.product1, data.product2].map((item) => (
          <Card key={item.id}>
            <CardHeader title={item.name} subtitle={item.brand} action={<MatchBadge percentage={item.match_percentage} />} />
            <CardBody className="flex items-center justify-between">
              <div>
                <p className="text-lg font-extrabold text-[#5050F0]">{item.price}</p>
                <p className="text-xs text-[#7A8398]">Rating: ★ {item.rating}</p>
              </div>
              <Link to={`/product/${encodeURIComponent(item.id)}`}>
                <Button size="sm" variant="secondary">
                  View Product
                </Button>
              </Link>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  )
}
