import {
  AlertCircle,
  Bell,
  LineChart,
  PlusCircle,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  DashboardSkeleton,
  DataTable,
  Dialog,
  EmptyState,
  Input,
  Select,
  type DataTableColumn,
} from '../components'
import { useAuth, useToast } from '../hooks'
import {
  catalogService,
  extractApiError,
  priceTrackingService,
  type PriceHistoryObservation,
  type PriceHistoryResponse,
} from '../services'
import type { ApiProduct } from '../types'
import { formatINR } from '../utilities'

export function PriceTrackingPage() {
  const { id } = useParams()
  const { isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [catalog, setCatalog] = useState<ApiProduct[]>([])
  const [selectedProductId, setSelectedProductId] = useState(
    id ? decodeURIComponent(id) : 'jbl_510bt',
  )
  const [platform, setPlatform] = useState<'all' | 'amazon' | 'flipkart'>('all')
  const [historyData, setHistoryData] = useState<PriceHistoryResponse | null>(null)
  const [targetPriceInput, setTargetPriceInput] = useState('')
  const [hasAlert, setHasAlert] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savingAlert, setSavingAlert] = useState(false)

  // Community observation modal
  const [obsOpen, setObsOpen] = useState(false)
  const [obsUrl, setObsUrl] = useState('')
  const [obsPrice, setObsPrice] = useState('')
  const [obsCoupon, setObsCoupon] = useState('')
  const [obsPrime, setObsPrime] = useState(false)
  const [obsSubmitting, setObsSubmitting] = useState(false)
  const [obsError, setObsError] = useState<string | null>(null)

  useEffect(() => {
    if (id) setSelectedProductId(decodeURIComponent(id))
  }, [id])

  useEffect(() => {
    catalogService
      .listAllProducts(100)
      .then(setCatalog)
      .catch(() => {})
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const hist = await priceTrackingService.getHistory(selectedProductId, platform)
      setHistoryData(hist)

      if (isAuthenticated && hist.product?.id) {
        const alertRes = await priceTrackingService
          .getAlert(hist.product.id)
          .catch(() => null)
        if (alertRes?.has_alert && alertRes.data) {
          setHasAlert(true)
          setTargetPriceInput(String(alertRes.data.target_price))
        } else {
          setHasAlert(false)
          setTargetPriceInput('')
        }
      } else {
        setHasAlert(false)
      }
    } catch (err) {
      notify({
        title: 'Price history unavailable',
        message: extractApiError(err),
        tone: 'error',
      })
    } finally {
      setLoading(false)
    }
  }, [selectedProductId, platform, isAuthenticated, notify])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const activeProductId = historyData?.product?.id ?? selectedProductId

  const handleSaveAlert = async (event: FormEvent) => {
    event.preventDefault()
    if (!isAuthenticated) {
      notify({ title: 'Sign in required', message: 'Sign in to set price alerts.', tone: 'info' })
      navigate('/login')
      return
    }
    const priceNum = Number(targetPriceInput)
    if (!Number.isFinite(priceNum) || priceNum < 1) {
      notify({ title: 'Enter a valid target price', tone: 'warning' })
      return
    }
    setSavingAlert(true)
    try {
      const res = await priceTrackingService.setAlert(activeProductId, priceNum)
      setHasAlert(true)
      notify({ title: 'Price Alert Saved', message: res.message, tone: 'success' })
    } catch (err) {
      notify({ title: 'Alert failed', message: extractApiError(err), tone: 'error' })
    } finally {
      setSavingAlert(false)
    }
  }

  const handleRemoveAlert = async () => {
    setSavingAlert(true)
    try {
      await priceTrackingService.removeAlert(activeProductId)
      setHasAlert(false)
      setTargetPriceInput('')
      notify({ title: 'Alert deactivated', tone: 'info' })
    } catch (err) {
      notify({ title: 'Remove failed', message: extractApiError(err), tone: 'error' })
    } finally {
      setSavingAlert(false)
    }
  }

  const handleSubmitObservation = async (event: FormEvent) => {
    event.preventDefault()
    setObsError(null)
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    const priceNum = Number(obsPrice)
    if (!obsUrl.trim() || !Number.isFinite(priceNum) || priceNum < 10) {
      setObsError('Enter a direct amazon.in or flipkart.com product URL and a price >= ₹10.')
      return
    }
    setObsSubmitting(true)
    try {
      const res = await priceTrackingService.submitObservation({
        product_id: activeProductId,
        product_url: obsUrl.trim(),
        observed_price: priceNum,
        in_stock: true,
        is_prime_offer: obsPrime,
        coupon_discount_text: obsCoupon.trim() || undefined,
      })
      notify({
        title: 'Observation recorded',
        message: res.message ?? 'Thank you for contributing verified pricing.',
        tone: 'success',
      })
      setObsOpen(false)
      setObsUrl('')
      setObsPrice('')
      setObsCoupon('')
      void loadData()
    } catch (err) {
      setObsError(extractApiError(err, 'Failed to submit price observation.'))
    } finally {
      setObsSubmitting(false)
    }
  }

  const columns: DataTableColumn<PriceHistoryObservation>[] = [
    {
      key: 'platform',
      header: 'Platform',
      render: (r) => (
        <Badge tone={r.platform === 'amazon' ? 'indigo' : 'teal'}>
          {r.platform}
        </Badge>
      ),
    },
    {
      key: 'price',
      header: 'Observed Price',
      render: (r) => <span className="font-bold">{formatINR(r.observed_price)}</span>,
    },
    {
      key: 'source',
      header: 'Source',
      render: (r) => <span className="text-xs text-[#7A8398]">{r.observation_source ?? '—'}</span>,
    },
    {
      key: 'status',
      header: 'Verification',
      render: (r) => <Badge tone="neutral">{r.verification_status ?? 'unverified'}</Badge>,
    },
    {
      key: 'date',
      header: 'Observed At',
      align: 'right',
      render: (r) => <span className="text-xs text-[#7A8398]">{r.observed_at}</span>,
    },
  ]

  const observations = historyData?.history ?? []

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
            <LineChart className="h-3.5 w-3.5" />
            Verified Price Intelligence
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E2135]">
            Price Tracking & Alerts
          </h1>
        </div>

        <Button
          size="sm"
          variant="teal"
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={() => {
            if (!isAuthenticated) {
              notify({ title: 'Sign in required', message: 'Sign in to submit a live price.', tone: 'info' })
              navigate('/login')
              return
            }
            setObsOpen(true)
          }}
        >
          Submit Retailer Price
        </Button>
      </div>

      {/* Selectors */}
      <Card>
        <CardBody className="grid gap-4 p-5 sm:grid-cols-12">
          <div className="sm:col-span-8">
            <Select
              label="Tracked Product"
              value={activeProductId}
              onChange={(e) => navigate(`/price-tracking/${encodeURIComponent(e.target.value)}`)}
              options={
                catalog.length > 0
                  ? catalog.map((item) => ({
                      label: `${item.name} (${formatINR(item.numeric_price)})`,
                      value: item.id,
                    }))
                  : [{ label: selectedProductId, value: selectedProductId }]
              }
            />
          </div>

          <div className="sm:col-span-4">
            <Select
              label="Platform Filter"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as 'all' | 'amazon' | 'flipkart')}
              options={[
                { label: 'All Platforms', value: 'all' },
                { label: 'Amazon India', value: 'amazon' },
                { label: 'Flipkart', value: 'flipkart' },
              ]}
            />
          </div>
        </CardBody>
      </Card>

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* History Panel */}
          <div className="space-y-4 lg:col-span-8">
            <Card>
              <CardHeader
                title={historyData?.product?.name ?? 'Price History'}
                subtitle={
                  historyData?.product
                    ? `Current catalog price: ${formatINR(historyData.product.numeric_price)}`
                    : undefined
                }
                action={
                  <Badge tone="indigo">
                    {observations.length} verified point{observations.length === 1 ? '' : 's'}
                  </Badge>
                }
              />
              <CardBody>
                {observations.length === 0 ? (
                  <EmptyState
                    icon={<ShieldCheck className="h-5 w-5" />}
                    title="No genuine price history recorded yet"
                    description="SmartCart never fabricates or estimates past prices. Submit a direct Amazon.in or Flipkart.com observation to record real price tracking."
                  />
                ) : (
                  <DataTable
                    columns={columns}
                    rows={observations}
                    rowKey={(r, ) => `${r.platform}_${r.observed_at}_${r.observed_price}`}
                  />
                )}
              </CardBody>
            </Card>
          </div>

          {/* Target Alert Panel */}
          <div className="lg:col-span-4">
            <Card>
              <CardHeader
                title="Target Price Alert"
                subtitle="Notifies you when observed price drops below target"
                action={<Bell className="h-4 w-4 text-[#5050F0]" />}
              />
              <CardBody className="space-y-4">
                {!isAuthenticated ? (
                  <div className="space-y-3">
                    <p className="text-xs text-[#7A8398]">
                      Sign in with your SmartCart account to create and manage Bearer-authenticated price drop alerts.
                    </p>
                    <Link to="/login">
                      <Button fullWidth size="sm">
                        Sign in to Set Alert
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleSaveAlert} className="space-y-4">
                    <Input
                      label="Target Price (₹)"
                      type="number"
                      min={1}
                      value={targetPriceInput}
                      onChange={(e) => setTargetPriceInput(e.target.value)}
                      placeholder="e.g. 19999"
                    />
                    <div className="flex flex-col gap-2">
                      <Button type="submit" fullWidth loading={savingAlert}>
                        {hasAlert ? 'Update Price Alert' : 'Save Price Alert'}
                      </Button>
                      {hasAlert ? (
                        <Button
                          type="button"
                          variant="ghost"
                          fullWidth
                          leftIcon={<Trash2 className="h-3.5 w-3.5 text-rose-600" />}
                          onClick={() => void handleRemoveAlert()}
                        >
                          Deactivate Alert
                        </Button>
                      ) : null}
                    </div>
                  </form>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {/* Submit Retailer Observation Dialog */}
      <Dialog
        open={obsOpen}
        onClose={() => setObsOpen(false)}
        title="Submit Live Retailer Price"
        subtitle="Direct amazon.in or flipkart.com product URLs only (max 5/hour)"
      >
        <form onSubmit={handleSubmitObservation} className="space-y-4">
          {obsError ? (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{obsError}</span>
            </div>
          ) : null}

          <Input
            label="Retailer Product URL"
            type="url"
            value={obsUrl}
            onChange={(e) => setObsUrl(e.target.value)}
            placeholder="https://www.amazon.in/dp/B0..."
          />
          <Input
            label="Observed Price (₹ INR)"
            type="number"
            min={10}
            value={obsPrice}
            onChange={(e) => setObsPrice(e.target.value)}
            placeholder="e.g. 24999"
          />
          <Input
            label="Coupon / Bank Offer (Optional)"
            value={obsCoupon}
            onChange={(e) => setObsCoupon(e.target.value)}
            placeholder="e.g. ₹1,500 HDFC Instant Discount"
          />
          <label className="flex items-center gap-2 text-xs font-medium text-[#1E2135]">
            <input
              type="checkbox"
              checked={obsPrime}
              onChange={(e) => setObsPrime(e.target.checked)}
              className="h-4 w-4 rounded accent-[#5050F0]"
            />
            Prime / Plus exclusive offer
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setObsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={obsSubmitting}>
              Submit Observation
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
