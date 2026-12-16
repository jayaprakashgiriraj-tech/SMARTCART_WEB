import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  ExternalLink,
  LineChart,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Dialog,
  EmptyState,
  Input,
  ProductCardSkeleton,
  Skeleton,
} from '../components'
import { useAuth, useToast } from '../hooks'
import {
  catalogService,
  type AiSearchFilters,
  type AiSearchProductItem,
  type AiSearchResponse,
  type AiStorePriceSnapshot,
} from '../services/catalogService'
import {
  extractMlError,
  mlService,
  type MlAssistantContext,
  type MlClassifyResponse,
  type MlHealthResponse,
  type MlPriceAnalyticsResponse,
} from '../services'

type AiTab = 'assistant' | 'search' | 'price' | 'classify'

interface AssistantProductCardItem {
  id: string
  name: string
  brand?: string
  category?: string
  price?: number | string
  rating?: number | string
  match_reason?: string
  is_available?: boolean
  store_prices?: AiSearchProductItem['store_prices']
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  intent?: string
  products?: AssistantProductCardItem[]
  discoveryQuery?: string
  parsedFilters?: AiSearchFilters | null
  totalCount?: number
  hasMore?: boolean
  nextPage?: number | null
  isLoadingMore?: boolean
  timestamp: string
}

export function isShoppingDiscoveryQuery(raw: string): boolean {
  const q = raw.trim().toLowerCase()
  if (!q) return false

  const hasCompareWord = q.includes('compare ') || q.includes(' vs ') || q.includes('difference between')
  if (hasCompareWord) return false

  const hasPriceSignal = /(?:under|below|less than|within|above|over|between|budget|₹|\brs\.?|\d+\s*k\b)/.test(q)
  const hasDiscoveryVerb = /\b(?:need|want|find|show|search|recommend|suggest|looking for|buy|get me|all available|best|top|cheapest)\b/.test(q)
  const hasCatalogEntity = /\b(?:mobile|mobiles|phone|phones|smartphone|smartphones|laptop|laptops|headphone|headphones|headset|headsets|earphone|earphones|earbud|earbuds|speaker|speakers|neckband|soundbar|watch|watches|tv|fridge|tablet|samsung|apple|iphone|vivo|oppo|realme|redmi|xiaomi|oneplus|motorola|moto|poco|iqoo|nothing|google|jbl|boat|sony|zebronics|noise|ptron|boult|goboult|skullcandy|jabra|lava|dell|hp|lenovo|asus|acer|msi|primebook|narzo|5g|ram)\b/.test(q)
  const wordCount = q.split(/\s+/).filter(Boolean).length
  const isConversationalQuestion = /^(?:what|why|how|when|where|who|can you|could you|tell me|explain|is it|should i)\b/.test(q)

  return hasPriceSignal || (hasDiscoveryVerb && hasCatalogEntity) || (hasCatalogEntity && wordCount <= 4 && !isConversationalQuestion)
}

function formatInterpretedFiltersSummary(filters?: AiSearchFilters | null): string {
  if (!filters) return ''
  const parts: string[] = []
  if (filters.brand) parts.push(`Brand: ${filters.brand}`)
  if (filters.category) parts.push(`Category: ${filters.category}`)
  if (filters.min_price != null && filters.max_price != null) {
    parts.push(`Budget: ₹${filters.min_price.toLocaleString('en-IN')}–₹${filters.max_price.toLocaleString('en-IN')}`)
  } else if (filters.max_price != null) {
    parts.push(`Max: ₹${filters.max_price.toLocaleString('en-IN')}`)
  } else if (filters.min_price != null) {
    parts.push(`Min: ₹${filters.min_price.toLocaleString('en-IN')}`)
  }
  if (filters.keywords && filters.keywords.length > 0) {
    parts.push(`Keywords: ${filters.keywords.join(', ')}`)
  }
  return parts.join(' · ')
}

function mapAiProductToCard(p: AiSearchProductItem): AssistantProductCardItem {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    category: p.category_name,
    price: p.numeric_price,
    rating: p.rating,
    match_reason: p.recommendation_summary || p.best_for || undefined,
    is_available: p.is_available ?? p.stock_quantity > 0,
    store_prices: p.store_prices,
  }
}

function StorePriceLine({
  label,
  offer,
}: {
  label: 'Amazon' | 'Flipkart'
  offer?: AiStorePriceSnapshot | null
}) {
  const isAvailable = Boolean(offer?.available && offer.price && offer.price > 0)
  const safeUrl =
    offer?.product_url && /^https?:\/\//i.test(offer.product_url) ? offer.product_url : null
  const labelColor = label === 'Amazon' ? 'text-[#B45309]' : 'text-[#1D4ED8]'

  return (
    <div className="flex items-center justify-between gap-2 text-[11px]">
      <span className={isAvailable ? `font-semibold ${labelColor}` : 'text-[#94A3B8]'}>
        {label}:{' '}
        {isAvailable ? (
          <>
            ₹{offer!.price!.toLocaleString('en-IN')}
            {offer?.is_stale ? ' (Stale dataset)' : ''}
            {offer && !offer.in_stock ? ' · Out of stock' : ''}
          </>
        ) : (
          'Unavailable'
        )}
      </span>
      {isAvailable && safeUrl ? (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 font-semibold text-[#5050F0] hover:underline"
        >
          View
          <ExternalLink className="h-3 w-3" />
        </a>
      ) : null}
    </div>
  )
}

const STARTER_PROMPTS = [
  'I need a phone under 25000',
  'What does OIS mean?',
  'Compare Nothing Phone 2a with OnePlus 12R',
  'Show me laptops for coding',
]

function createSessionId(userId?: number): string {
  const rand = Math.random().toString(36).slice(2, 8)
  return `web_${userId ?? 'guest'}_${Date.now()}_${rand}`
}

function formatFormattedLines(text: string) {
  return text.split('\n').map((line, idx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g)
    return (
      <p key={idx} className={idx > 0 ? 'mt-1.5' : undefined}>
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-semibold text-[#1E2135]">
                {part.slice(2, -2)}
              </strong>
            )
          }
          return <span key={pIdx}>{part}</span>
        })}
      </p>
    )
  })
}

export function AiAssistantPage() {
  const { user } = useAuth()
  const { notify } = useToast()

  const storagePrefix = `smartcart_ai_v1_${user?.id ?? 'guest'}`
  const [activeTab, setActiveTab] = useState<AiTab>('assistant')

  // Health state
  const [health, setHealth] = useState<MlHealthResponse | null>(null)
  const [healthLoading, setHealthLoading] = useState(true)
  const [healthError, setHealthError] = useState<string | null>(null)

  // Assistant chat state
  const [sessionId, setSessionId] = useState<string>(() => {
    return localStorage.getItem(`${storagePrefix}_session`) || createSessionId(user?.id)
  })
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(`${storagePrefix}_messages`)
      return saved ? (JSON.parse(saved) as ChatMessage[]) : []
    } catch {
      return []
    }
  })
  const [activeContext, setActiveContext] = useState<MlAssistantContext>({})
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatError, setChatError] = useState<string | null>(null)
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null)
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false)
  const chatEndRef = useRef<HTMLDivElement | null>(null)

  // Semantic Search state (PHP /ai/search.php)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResult, setSearchResult] = useState<AiSearchResponse | null>(null)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchLoadingMore, setSearchLoadingMore] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)

  // Price Forecast state
  const [priceProductId, setPriceProductId] = useState('mob_1')
  const [targetAlertPrice, setTargetAlertPrice] = useState('')
  const [priceData, setPriceData] = useState<MlPriceAnalyticsResponse | null>(null)
  const [priceLoading, setPriceLoading] = useState(false)
  const [priceError, setPriceError] = useState<string | null>(null)

  // Classifier state
  const [classifyTitle, setClassifyTitle] = useState('')
  const [classifyDesc, setClassifyDesc] = useState('')
  const [classifyResult, setClassifyResult] = useState<MlClassifyResponse | null>(null)
  const [classifyLoading, setClassifyLoading] = useState(false)
  const [classifyError, setClassifyError] = useState<string | null>(null)

  const checkHealth = useCallback(async () => {
    setHealthLoading(true)
    setHealthError(null)
    try {
      const res = await mlService.health()
      setHealth(res)
    } catch (err) {
      setHealth(null)
      setHealthError(extractMlError(err))
    } finally {
      setHealthLoading(false)
    }
  }, [])

  useEffect(() => {
    void checkHealth()
  }, [checkHealth])

  useEffect(() => {
    localStorage.setItem(`${storagePrefix}_session`, sessionId)
  }, [sessionId, storagePrefix])

  useEffect(() => {
    localStorage.setItem(`${storagePrefix}_messages`, JSON.stringify(messages.slice(-50)))
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, storagePrefix])

  const sendChatMessage = async (rawMessage: string, isRetry = false) => {
    const trimmed = rawMessage.trim()
    if (!trimmed || chatLoading) return

    setChatError(null)
    setLastFailedPrompt(null)

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages((prev) => [...prev, userMsg])
      setChatInput('')
    }

    setChatLoading(true)
    try {
      if (isShoppingDiscoveryQuery(trimmed)) {
        const res = await catalogService.aiSearch({
          query: trimmed,
          page: 1,
          page_size: 25,
        })
        const filters = res.parsed_filters ?? null
        setActiveContext({
          category: filters?.category ?? undefined,
          budget: filters?.max_price ?? undefined,
          priority: filters?.brand ?? undefined,
        })
        const filterLine = formatInterpretedFiltersSummary(filters)
        const summaryPrefix = filters?.summary || 'Interpreted your shopping request'
        const replyText =
          res.total_count === 0 || res.products.length === 0
            ? `No matching products found in the verified catalog.${filterLine ? `\n${filterLine}` : ''}`
            : `${summaryPrefix}.\nFound ${res.total_count} matching products (showing ${res.products.length} of ${res.total_count}).${filterLine ? `\n${filterLine}` : ''}`

        const botMsg: ChatMessage = {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: replyText,
          intent: res.ai_used ? 'GEMINI AI' : 'CATALOG SEARCH',
          products: res.products.map(mapAiProductToCard),
          discoveryQuery: trimmed,
          parsedFilters: filters,
          totalCount: res.total_count,
          hasMore: res.has_more,
          nextPage: res.next_page,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
        setMessages((prev) => [...prev, botMsg])
      } else {
        const res = await catalogService.aiChat(trimmed)
        const botMsg: ChatMessage = {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: res.reply || res.message || 'Response received.',
          intent: res.ai_used ? 'GEMINI AI' : 'ASSISTANT',
          products: (res.recommended_products || []).map((rp, idx) => ({
            id: rp.id || `rec_${idx}_${rp.name}`,
            name: rp.name,
            price: rp.price,
            rating: rp.rating,
            match_reason: rp.match_reason,
          })),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
        setMessages((prev) => [...prev, botMsg])
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unable to reach SmartCart AI backend.'
      setChatError(errMsg)
      setLastFailedPrompt(trimmed)
    } finally {
      setChatLoading(false)
    }
  }

  const handleLoadMoreChat = async (messageId: string) => {
    const target = messages.find((m) => m.id === messageId)
    if (!target || !target.discoveryQuery || !target.hasMore || !target.nextPage || target.isLoadingMore) {
      return
    }
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, isLoadingMore: true } : m)),
    )
    try {
      const res = await catalogService.aiSearch({
        query: target.discoveryQuery,
        page: target.nextPage,
        page_size: 25,
        filters: target.parsedFilters ?? null,
      })
      const existingIds = new Set((target.products ?? []).map((p) => p.id))
      const appended = res.products
        .filter((p) => !existingIds.has(p.id))
        .map(mapAiProductToCard)
      const mergedProducts = [...(target.products ?? []), ...appended]
      const filterLine = formatInterpretedFiltersSummary(target.parsedFilters)
      const summaryPrefix = target.parsedFilters?.summary || 'Interpreted your shopping request'
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? {
                ...m,
                text: `${summaryPrefix}.\nFound ${res.total_count} matching products (showing ${mergedProducts.length} of ${res.total_count}).${filterLine ? `\n${filterLine}` : ''}`,
                products: mergedProducts,
                totalCount: res.total_count,
                hasMore: res.has_more,
                nextPage: res.next_page,
                isLoadingMore: false,
              }
            : m,
        ),
      )
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, isLoadingMore: false } : m)),
      )
    }
  }

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault()
    void sendChatMessage(chatInput)
  }

  const confirmResetConversation = () => {
    const nextSession = createSessionId(user?.id)
    setSessionId(nextSession)
    setMessages([])
    setActiveContext({})
    setChatError(null)
    setLastFailedPrompt(null)
    setResetConfirmOpen(false)
    localStorage.removeItem(`${storagePrefix}_messages`)
    notify({
      title: 'New Conversation',
      message: 'Started a fresh AI assistant session.',
      tone: 'info',
    })
  }

  const handleSearchSubmit = async (e?: FormEvent) => {
    e?.preventDefault()
    if (!searchQuery.trim() || searchLoading) return
    setSearchLoading(true)
    setSearchError(null)
    try {
      const res = await catalogService.aiSearch({
        query: searchQuery.trim(),
        page: 1,
        page_size: 25,
      })
      setSearchResult(res)
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Unable to execute AI catalog search.')
    } finally {
      setSearchLoading(false)
    }
  }

  const handleSearchLoadMore = async () => {
    if (!searchResult || !searchResult.has_more || !searchResult.next_page || searchLoadingMore) return
    setSearchLoadingMore(true)
    try {
      const res = await catalogService.aiSearch({
        query: searchResult.query,
        page: searchResult.next_page,
        page_size: searchResult.page_size,
        filters: searchResult.parsed_filters ?? null,
      })
      const existingIds = new Set(searchResult.products.map((p) => p.id))
      const appended = res.products.filter((p) => !existingIds.has(p.id))
      setSearchResult({
        ...res,
        products: [...searchResult.products, ...appended],
      })
    } finally {
      setSearchLoadingMore(false)
    }
  }

  const handlePriceSubmit = async (e?: FormEvent) => {
    e?.preventDefault()
    if (!priceProductId.trim() || priceLoading) return
    setPriceLoading(true)
    setPriceError(null)
    try {
      const alertNum = targetAlertPrice.trim() ? Number(targetAlertPrice) : undefined
      const res = await mlService.getPriceIntelligence(
        priceProductId.trim(),
        60,
        Number.isFinite(alertNum) ? alertNum : undefined,
      )
      setPriceData(res)
    } catch (err) {
      setPriceData(null)
      setPriceError(extractMlError(err))
    } finally {
      setPriceLoading(false)
    }
  }

  const handleClassifySubmit = async (e?: FormEvent) => {
    e?.preventDefault()
    if (!classifyTitle.trim() && !classifyDesc.trim()) return
    setClassifyLoading(true)
    setClassifyError(null)
    try {
      const res = await mlService.classify({
        title: classifyTitle.trim(),
        description: classifyDesc.trim(),
      })
      setClassifyResult(res)
    } catch (err) {
      setClassifyError(extractMlError(err))
    } finally {
      setClassifyLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header + Local ML Engine Status */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#5050F0]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1E2135]">
              SmartCart AI Studio
            </h1>
          </div>
          <p className="mt-1 text-sm text-[#7A8398]">
            Powered by the local Scikit-learn NLP, TF-IDF retrieval, Random Forest price forecast &amp; classification models.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {healthLoading ? (
            <Badge tone="neutral">Checking ML Engine...</Badge>
          ) : health ? (
            <Badge tone="teal">
              <CheckCircle2 className="h-3.5 w-3.5" />
              ML Engine Online {health.version ? `(${String(health.version)})` : ''}
            </Badge>
          ) : (
            <Badge tone="rose">
              <AlertCircle className="h-3.5 w-3.5" />
              ML Engine Offline
            </Badge>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void checkHealth()}
            disabled={healthLoading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${healthLoading ? 'animate-spin' : ''}`} />
            Refresh Status
          </Button>
        </div>
      </div>

      {healthError && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Local ML service connection issue</p>
              <p className="text-xs text-rose-700">{healthError}</p>
            </div>
          </div>
          <Button size="sm" variant="secondary" onClick={() => void checkHealth()}>
            Retry
          </Button>
        </div>
      )}

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#ECEFF8] pb-3">
        {[
          { id: 'assistant' as const, label: 'Shopping Assistant', icon: MessageSquare },
          { id: 'search' as const, label: 'AI Semantic Search', icon: Search },
          { id: 'price' as const, label: 'Price Intelligence', icon: LineChart },
          { id: 'classify' as const, label: 'Product Classifier', icon: Tag },
        ].map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#5050F0] text-white shadow-xs'
                  : 'border border-[#ECEFF8] bg-white text-[#7A8398] hover:border-[#D0D7FF] hover:text-[#1E2135]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* TAB 1: Shopping Assistant */}
      {activeTab === 'assistant' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="flex min-w-0 flex-col lg:col-span-2">
            <CardHeader
              title="Multi-Turn Shopping Assistant"
              subtitle={`Session: ${sessionId}`}
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={messages.length === 0}
                  onClick={() => setResetConfirmOpen(true)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  New Chat
                </Button>
              }
            />
            <CardBody className="flex flex-1 flex-col gap-4">
              {/* Messages List */}
              <div className="min-h-[340px] max-h-[520px] space-y-4 overflow-y-auto rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-4">
                {messages.length === 0 ? (
                  <EmptyState
                    icon={<Bot className="h-6 w-6 text-[#5050F0]" />}
                    title="Ask SmartCart AI anything about products"
                    description="Try asking for phones under a budget, spec explanations (OIS, AMOLED, ANC), or direct product comparisons."
                  />
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-[#5050F0] text-white shadow-xs'
                            : 'border border-[#ECEFF8] bg-white text-[#475569] shadow-2xs'
                        }`}
                      >
                        {msg.role === 'assistant' ? formatFormattedLines(msg.text) : msg.text}
                        <div className="mt-2 flex items-center gap-2 text-[11px] opacity-75">
                          <span>{msg.timestamp}</span>
                          {msg.intent && (
                            <span
                              className={`rounded px-1.5 py-0.5 font-medium ${
                                msg.role === 'user'
                                  ? 'bg-white/20 text-white'
                                  : 'bg-[#EEF0FF] text-[#5050F0]'
                              }`}
                            >
                              {msg.intent}
                            </span>
                          )}
                        </div>
                      </div>

                      {msg.products && msg.products.length > 0 && (
                        <div className="mt-2.5 w-full max-w-[94%] space-y-2.5">
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            {msg.products.map((prod) => {
                              const hasRealId = Boolean(prod.id && !prod.id.startsWith('rec_'))
                              return (
                                <div
                                  key={prod.id}
                                  className="flex flex-col rounded-2xl border border-[#ECEFF8] bg-white p-3.5 text-xs transition-all hover:border-[#D0D7FF] hover:shadow-xs"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    {hasRealId ? (
                                      <Link
                                        to={`/product/${encodeURIComponent(prod.id)}`}
                                        className="font-bold text-[#1E2135] hover:text-[#5050F0] line-clamp-2"
                                      >
                                        {prod.name}
                                      </Link>
                                    ) : (
                                      <p className="font-bold text-[#1E2135] line-clamp-2">{prod.name}</p>
                                    )}
                                    {prod.rating !== undefined && (
                                      <Badge tone="teal">{prod.rating}★</Badge>
                                    )}
                                  </div>
                                  {(prod.brand || prod.category) && (
                                    <p className="mt-0.5 text-[11px] text-[#7A8398]">
                                      {[prod.brand, prod.category].filter(Boolean).join(' · ')}
                                    </p>
                                  )}
                                  <p className="mt-1 text-sm font-extrabold text-[#5050F0]">
                                    Catalog:{' '}
                                    {typeof prod.price === 'number'
                                      ? `₹${prod.price.toLocaleString('en-IN')}`
                                      : prod.price || 'Price N/A'}
                                  </p>

                                  {prod.store_prices ? (
                                    <div className="mt-2 space-y-1 rounded-xl border border-[#ECEFF8] bg-[#F8FAFC] p-2">
                                      <StorePriceLine label="Amazon" offer={prod.store_prices.amazon} />
                                      <StorePriceLine label="Flipkart" offer={prod.store_prices.flipkart} />
                                    </div>
                                  ) : null}

                                  {prod.match_reason && (
                                    <p className="mt-1.5 text-[#7A8398] line-clamp-2">{prod.match_reason}</p>
                                  )}
                                  <div className="mt-auto pt-2.5">
                                    <Link
                                      to={
                                        hasRealId
                                          ? `/product/${encodeURIComponent(prod.id)}`
                                          : `/search?query=${encodeURIComponent(prod.name)}`
                                      }
                                      className="text-xs font-semibold text-[#5050F0] hover:underline"
                                    >
                                      {hasRealId ? 'View Product & Compare →' : 'Search in Catalog →'}
                                    </Link>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                          {msg.hasMore && msg.nextPage ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              loading={Boolean(msg.isLoadingMore)}
                              onClick={() => void handleLoadMoreChat(msg.id)}
                            >
                              Load More ({Math.max(0, (msg.totalCount ?? 0) - msg.products.length)} remaining)
                            </Button>
                          ) : null}
                        </div>
                      )}
                    </div>
                  ))
                )}

                {chatLoading && (
                  <div className="flex items-start gap-2.5">
                    <div className="w-64 space-y-2 rounded-2xl border border-[#ECEFF8] bg-white p-3.5">
                      <Skeleton className="h-3 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Error & Retry */}
              {chatError && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  <span>{chatError}</span>
                  {lastFailedPrompt && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => void sendChatMessage(lastFailedPrompt, true)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Retry
                    </Button>
                  )}
                </div>
              )}

              {/* Prompt Form */}
              <form onSubmit={handleChatSubmit} className="flex gap-2">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about phones under ₹25,000, specs like OIS/AMOLED, or comparisons..."
                  disabled={chatLoading}
                  className="flex-1"
                />
                <Button type="submit" disabled={chatLoading || !chatInput.trim()}>
                  <Send className="h-4 w-4" />
                  Send
                </Button>
              </form>
            </CardBody>
          </Card>

          {/* Right Panel: Active Context + Starter Queries */}
          <div className="space-y-4">
            <Card>
              <CardHeader title="Conversation Memory" subtitle="Tracked dialog slots" />
              <CardBody className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-[#7A8398]">Category</span>
                  <span className="font-semibold text-[#1E2135]">
                    {activeContext.category || 'Any'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#7A8398]">Max Budget</span>
                  <span className="font-semibold text-[#1E2135]">
                    {activeContext.budget ? `₹${activeContext.budget.toLocaleString('en-IN')}` : 'Not set'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#7A8398]">Priority</span>
                  <span className="font-semibold text-[#1E2135]">
                    {activeContext.priority || 'Balanced'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#7A8398]">Focused Product</span>
                  <span className="truncate font-semibold text-[#1E2135]">
                    {activeContext.current_product || 'None'}
                  </span>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Sample Queries" subtitle="One-click prompts" />
              <CardBody className="flex flex-col gap-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={chatLoading}
                    onClick={() => void sendChatMessage(prompt)}
                    className="rounded-xl border border-[#ECEFF8] bg-[#FAFBFF] px-3.5 py-2.5 text-left text-xs font-semibold text-[#1E2135] transition-all hover:border-[#D0D7FF] hover:bg-[#EEF0FF]/60 hover:text-[#5050F0] disabled:opacity-50 cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: AI Semantic Search */}
      {activeTab === 'search' && (
        <Card>
          <CardHeader
            title="AI Natural-Language Search & Retrieval"
            subtitle="TF-IDF relevance ranking with typo tolerance and slot extraction (/api/search)"
          />
          <CardBody className="space-y-4">
            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2.5 sm:flex-row">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. best 5G phone under 25000 with OIS camera"
                className="flex-1"
              />
              <Button type="submit" loading={searchLoading} disabled={!searchQuery.trim()}>
                <Search className="h-4 w-4" />
                Run AI Search
              </Button>
            </form>

            {searchError && (
              <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                <span>{searchError}</span>
                <Button size="sm" variant="secondary" onClick={() => void handleSearchSubmit()}>
                  Retry
                </Button>
              </div>
            )}

            {searchLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <ProductCardSkeleton />
                <ProductCardSkeleton />
                <ProductCardSkeleton />
              </div>
            ) : searchResult ? (
              <div className="space-y-4">
                {searchResult.parsed_filters && (
                  <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-3.5 text-xs">
                    <span className="font-bold text-[#1E2135]">Extracted Filters:</span>
                    {searchResult.parsed_filters.brand && (
                      <Badge tone="indigo">brand: {searchResult.parsed_filters.brand}</Badge>
                    )}
                    {searchResult.parsed_filters.category && (
                      <Badge tone="indigo">category: {searchResult.parsed_filters.category}</Badge>
                    )}
                    {searchResult.parsed_filters.max_price != null && (
                      <Badge tone="indigo">
                        max: ₹{searchResult.parsed_filters.max_price.toLocaleString('en-IN')}
                      </Badge>
                    )}
                    <Badge tone="teal">total: {searchResult.total_count}</Badge>
                  </div>
                )}

                {searchResult.products.length === 0 ? (
                  <EmptyState
                    icon={<Search className="h-6 w-6" />}
                    title="No semantic matches found"
                    description="Try broadening your budget or changing product keywords."
                  />
                ) : (
                  <div className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {searchResult.products.map((item) => (
                        <Card key={item.id} interactive className="flex flex-col p-4">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${encodeURIComponent(item.id)}`}
                              className="text-sm font-bold text-[#1E2135] hover:text-[#5050F0] line-clamp-2"
                            >
                              {item.name}
                            </Link>
                            <Badge tone="teal">{item.rating}★</Badge>
                          </div>
                          <p className="mt-1 text-xs text-[#7A8398]">
                            {item.category_name} {item.brand ? `• ${item.brand}` : ''}
                          </p>
                          <p className="mt-2 text-base font-extrabold text-[#5050F0]">
                            ₹{item.numeric_price.toLocaleString('en-IN')}
                          </p>
                          {item.store_prices ? (
                            <div className="mt-2.5 space-y-1 rounded-xl border border-[#ECEFF8] bg-[#F8FAFC] p-2.5">
                              <StorePriceLine label="Amazon" offer={item.store_prices.amazon} />
                              <StorePriceLine label="Flipkart" offer={item.store_prices.flipkart} />
                            </div>
                          ) : null}
                          {item.recommendation_summary && (
                            <p className="mt-2 text-xs text-[#7A8398] line-clamp-2">
                              {item.recommendation_summary}
                            </p>
                          )}
                        </Card>
                      ))}
                    </div>
                    {searchResult.has_more && searchResult.next_page ? (
                      <Button
                        variant="secondary"
                        loading={searchLoadingMore}
                        onClick={() => void handleSearchLoadMore()}
                      >
                        Load More ({Math.max(0, searchResult.total_count - searchResult.products.length)} remaining)
                      </Button>
                    ) : null}
                  </div>
                )}
              </div>
            ) : null}
          </CardBody>
        </Card>
      )}

      {/* TAB 3: Price Intelligence */}
      {activeTab === 'price' && (
        <Card>
          <CardHeader
            title="ML Price Intelligence & 7-Day Forecast"
            subtitle="Random Forest Regressor historical & 7-day price prediction (/api/prices/{product_id})"
          />
          <CardBody className="space-y-4">
            <form onSubmit={handlePriceSubmit} className="grid gap-3 sm:grid-cols-3">
              <Input
                label="ML Catalog Product ID"
                value={priceProductId}
                onChange={(e) => setPriceProductId(e.target.value)}
                placeholder="e.g. mob_1, lap_1, aud_1"
              />
              <Input
                label="Target Alert Price (Optional ₹)"
                value={targetAlertPrice}
                onChange={(e) => setTargetAlertPrice(e.target.value)}
                placeholder="e.g. 22000"
                type="number"
              />
              <div className="flex items-end">
                <Button
                  type="submit"
                  loading={priceLoading}
                  disabled={!priceProductId.trim()}
                  className="w-full"
                >
                  <LineChart className="h-4 w-4" />
                  Forecast Price
                </Button>
              </div>
            </form>

            {priceError && (
              <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                <span>{priceError}</span>
                <Button size="sm" variant="secondary" onClick={() => void handlePriceSubmit()}>
                  Retry
                </Button>
              </div>
            )}

            {priceLoading ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-24 w-full rounded-2xl" />
              </div>
            ) : priceData ? (
              <div className="space-y-4">
                {priceData.product_name && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[#1E2135]">
                      {priceData.product_name}
                    </h3>
                    {priceData.is_all_time_low && <Badge tone="teal">All-Time Low</Badge>}
                  </div>
                )}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-4">
                    <p className="text-xs font-medium text-[#7A8398]">Current Price</p>
                    <p className="mt-1 text-lg font-extrabold text-[#1E2135]">
                      {priceData.current_price !== undefined
                        ? `₹${Number(priceData.current_price).toLocaleString('en-IN')}`
                        : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-4">
                    <p className="text-xs font-medium text-[#7A8398]">
                      {priceData.forecast?.forecast_days ?? 7}-Day Estimated Range
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-[#5050F0]">
                      {priceData.forecast?.estimated_range || '—'}
                    </p>
                    {priceData.forecast?.price_trend && (
                      <p className="mt-0.5 text-xs capitalize text-[#7A8398]">
                        Trend: {priceData.forecast.price_trend}
                      </p>
                    )}
                  </div>
                  <div className="rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-4">
                    <p className="text-xs font-medium text-[#7A8398]">Historical Low / High</p>
                    <p className="mt-1 text-sm font-bold text-[#1E2135]">
                      {priceData.lowest_price !== undefined
                        ? `₹${Number(priceData.lowest_price).toLocaleString('en-IN')}`
                        : '—'}
                      {' / '}
                      {priceData.highest_price !== undefined
                        ? `₹${Number(priceData.highest_price).toLocaleString('en-IN')}`
                        : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-4">
                    <p className="text-xs font-medium text-[#7A8398]">Average / Peak Savings</p>
                    <p className="mt-1 text-lg font-extrabold text-[#1E2135]">
                      {priceData.average_price !== undefined
                        ? `₹${Math.round(Number(priceData.average_price)).toLocaleString('en-IN')}`
                        : '—'}
                    </p>
                    {priceData.savings_from_peak_percent !== undefined && (
                      <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                        {priceData.savings_from_peak_percent}% off launch peak
                      </p>
                    )}
                  </div>
                </div>

                {priceData.recommendation && (
                  <div className="rounded-2xl border border-[#D0D7FF] bg-[#EEF0FF]/50 p-4 text-sm text-[#1E2135]">
                    <strong>AI Recommendation:</strong> {priceData.recommendation}
                  </div>
                )}
                {(priceData.disclaimer || priceData.forecast?.disclaimer) && (
                  <p className="text-xs text-[#7A8398]">
                    {priceData.disclaimer || priceData.forecast?.disclaimer}
                  </p>
                )}
              </div>
            ) : null}
          </CardBody>
        </Card>
      )}

      {/* TAB 4: Product Classifier */}
      {activeTab === 'classify' && (
        <Card>
          <CardHeader
            title="Product Category Classifier"
            subtitle="TF-IDF + Logistic Regression classifier into Mobiles, Laptops, Audio, Fashion, Home Appliances (/api/classify)"
          />
          <CardBody className="space-y-4">
            <form onSubmit={handleClassifySubmit} className="space-y-3">
              <Input
                label="Product Title"
                value={classifyTitle}
                onChange={(e) => setClassifyTitle(e.target.value)}
                placeholder="e.g. Sony WH-1000XM5 Wireless Noise Cancelling Headphones"
              />
              <Input
                label="Specs / Description (Optional)"
                value={classifyDesc}
                onChange={(e) => setClassifyDesc(e.target.value)}
                placeholder="e.g. 30 hours battery life, Bluetooth 5.2, ANC"
              />
              <Button
                type="submit"
                loading={classifyLoading}
                disabled={!classifyTitle.trim() && !classifyDesc.trim()}
              >
                <Tag className="h-4 w-4" />
                Classify Product
              </Button>
            </form>

            {classifyError && (
              <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                <span>{classifyError}</span>
                <Button size="sm" variant="secondary" onClick={() => void handleClassifySubmit()}>
                  Retry
                </Button>
              </div>
            )}

            {classifyLoading ? (
              <Skeleton className="h-40 w-full rounded-2xl" />
            ) : classifyResult ? (
              <div className="rounded-2xl border border-[#ECEFF8] bg-[#FAFBFF] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[#7A8398]">Predicted Category</p>
                    <p className="text-xl font-extrabold text-[#1E2135]">
                      {classifyResult.predicted_category || classifyResult.category || 'Unknown'}
                    </p>
                  </div>
                  {classifyResult.confidence !== undefined && (
                    <Badge tone="teal">
                      Confidence: {(Number(classifyResult.confidence) * 100).toFixed(1)}%
                    </Badge>
                  )}
                </div>

                {classifyResult.probabilities && (
                  <div className="mt-4 space-y-2.5">
                    {Object.entries(classifyResult.probabilities).map(([label, prob]) => (
                      <div key={label} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="font-semibold text-[#1E2135]">{label}</span>
                          <span className="text-[#7A8398]">
                            {(Number(prob) * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEFF8]">
                          <div
                            className="h-full rounded-full bg-[#5050F0] transition-all duration-300"
                            style={{ width: `${Math.min(100, Math.max(0, Number(prob) * 100))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </CardBody>
        </Card>
      )}

      {/* Confirmation Dialog for Clearing Chat History */}
      <Dialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Start a new AI conversation?"
        subtitle="This will clear your current chat history and dialog context."
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setResetConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={confirmResetConversation}>
              Clear &amp; Start Fresh
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#7A8398]">
          Your previous messages in this browser session will be cleared and a fresh session ID will be created.
        </p>
      </Dialog>
    </div>
  )
}
