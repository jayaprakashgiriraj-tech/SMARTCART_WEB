import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  MessageSquareText,
  MinusCircle,
  Star,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  DashboardSkeleton,
  EmptyState,
} from '../components'
import { catalogService, extractApiError, type ReviewAnalyzerResponse } from '../services'

export function AiReviewAnalyzerPage() {
  const { id = '' } = useParams()
  const decodedId = decodeURIComponent(id)
  const navigate = useNavigate()

  const [data, setData] = useState<ReviewAnalyzerResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    catalogService
      .reviewAnalyzer(decodedId)
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Failed to load review analysis.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [decodedId])

  if (loading) return <DashboardSkeleton />

  if (error || !data) {
    return (
      <EmptyState
        icon={<AlertCircle className="h-5 w-5 text-rose-600" />}
        title="Review analyzer unavailable"
        description={error ?? 'Could not load AI review summary.'}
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
        Back
      </button>

      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
              <MessageSquareText className="h-3.5 w-3.5" />
              AI Review Analyzer
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-[#1E2135]">
              {data.product.name}
            </h1>
            <p className="mt-1 text-xs text-[#7A8398]">
              {data.dataset_info.sample_reviews_count} sampled reviews · {data.dataset_info.sample_period}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Badge tone="neutral">{data.dataset_info.dataset_label}</Badge>
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] px-3.5 py-2 text-sm font-extrabold text-[#1E2135]">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {data.rating_breakdown.overall_rating}
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader title="Star Rating Distribution" />
          <CardBody className="space-y-3">
            {data.rating_breakdown.star_breakdown.map((row) => (
              <div key={row.star} className="flex items-center gap-3 text-xs">
                <span className="w-8 font-bold text-[#1E2135]">{row.star} ★</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#ECEFF8]">
                  <div
                    className="h-full rounded-full bg-[#5050F0]"
                    style={{ width: `${Math.min(100, Math.round(row.progress * 100))}%` }}
                  />
                </div>
                <span className="w-10 text-right font-semibold text-[#7A8398]">
                  {row.count}
                </span>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader title="Sentiment Analysis" />
          <CardBody className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl bg-[#ECFDF5] p-3">
                <p className="text-lg font-extrabold text-[#047857]">
                  {data.sentiment_analysis.positive_percentage}%
                </p>
                <p className="text-[11px] font-semibold text-[#047857]">Positive</p>
              </div>
              <div className="rounded-2xl bg-[#F1F5F9] p-3">
                <p className="text-lg font-extrabold text-[#475569]">
                  {data.sentiment_analysis.neutral_percentage}%
                </p>
                <p className="text-[11px] font-semibold text-[#475569]">Neutral</p>
              </div>
              <div className="rounded-2xl bg-rose-50 p-3">
                <p className="text-lg font-extrabold text-rose-700">
                  {data.sentiment_analysis.negative_percentage}%
                </p>
                <p className="text-[11px] font-semibold text-rose-700">Critical</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#7A8398]">{data.ai_summary}</p>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader title="Top Loved Highlights" />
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
          <CardHeader title="Common Complaints" />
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
    </div>
  )
}
