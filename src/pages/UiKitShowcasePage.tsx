import { Bell, Scale, Search, Sparkles, Tag } from 'lucide-react'
import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  DashboardSkeleton,
  DataTable,
  DecisionBadge,
  Dialog,
  EmptyState,
  Input,
  MatchBadge,
  ProductCard,
  Select,
  StockBadge,
  type DataTableColumn,
} from '../components'
import { useToast } from '../hooks'
import type { ApiProduct } from '../types'

interface ComparisonSampleRow {
  spec: string
  itemA: string
  itemB: string
  winner: 'A' | 'B' | 'Tie'
}

const SAMPLE_PRODUCTS: ApiProduct[] = [
  {
    id: 'jbl_510bt',
    name: 'JBL Tune 510BT Wireless On-Ear',
    brand: 'JBL',
    category_name: 'Audio',
    subcategory: 'Headsets',
    price_text: '₹2,799',
    numeric_price: 2799,
    rating: '4.3',
    review_count: 1420,
    stock_quantity: 18,
    specs: '40 hours battery · On-Ear · Hands-free mic · Multipoint',
    value_score: 9.1,
    match_percentage: 92,
    decision_tag: 'BUY',
    is_available: true,
  },
  {
    id: 'mob_s25_ultra',
    name: 'Samsung Galaxy S25 Ultra 5G',
    brand: 'Samsung',
    category_name: 'Mobiles',
    subcategory: 'Smartphones',
    price_text: '₹1,04,999',
    numeric_price: 104999,
    rating: '4.5',
    review_count: 5100,
    stock_quantity: 10,
    specs: '12GB RAM · 256GB Storage · 200MP Camera · S Pen',
    value_score: 9.2,
    match_percentage: 94,
    decision_tag: 'CONSIDER',
    is_available: true,
  },
]

const SAMPLE_COMPARISON: ComparisonSampleRow[] = [
  { spec: 'Battery Playtime', itemA: '40 hours', itemB: '70 hours', winner: 'B' },
  { spec: 'Call Microphone', itemA: 'Clear Voice Mic', itemB: 'Dual Mic', winner: 'A' },
  { spec: 'Multipoint Switch', itemA: 'Yes', itemB: 'Yes', winner: 'Tie' },
  { spec: 'Value Score (/10)', itemA: '9.1', itemB: '8.7', winner: 'A' },
]

const COMPARISON_COLUMNS: DataTableColumn<ComparisonSampleRow>[] = [
  {
    key: 'spec',
    header: 'Specification',
    render: (row) => <span className="font-semibold text-[#1E2135]">{row.spec}</span>,
  },
  {
    key: 'itemA',
    header: 'JBL Tune 510BT',
    render: (row) => (
      <span className={row.winner === 'A' ? 'font-bold text-[#5050F0]' : 'text-[#7A8398]'}>
        {row.itemA}
      </span>
    ),
  },
  {
    key: 'itemB',
    header: 'Soundcore H30i',
    render: (row) => (
      <span className={row.winner === 'B' ? 'font-bold text-[#14B8A6]' : 'text-[#7A8398]'}>
        {row.itemB}
      </span>
    ),
  },
  {
    key: 'winner',
    header: 'Edge',
    align: 'right',
    render: (row) => (
      <Badge tone={row.winner === 'Tie' ? 'neutral' : row.winner === 'A' ? 'indigo' : 'teal'}>
        {row.winner === 'Tie' ? 'Tie' : row.winner === 'A' ? 'JBL' : 'Soundcore'}
      </Badge>
    ),
  },
]

const PALETTE = [
  { name: 'Indigo Primary', hex: '#5050F0', textClass: 'text-white' },
  { name: 'Teal Confidence', hex: '#14B8A6', textClass: 'text-white' },
  { name: 'Deep Ink', hex: '#1E2135', textClass: 'text-white' },
  { name: 'Muted Slate', hex: '#7A8398', textClass: 'text-white' },
  { name: 'Quiet Canvas', hex: '#FAFBFF', textClass: 'text-[#1E2135] border border-[#ECEFF8]' },
]

export function UiKitShowcasePage() {
  const [searchValue, setSearchValue] = useState('')
  const [categoryValue, setCategoryValue] = useState('All')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [showSkeletons, setShowSkeletons] = useState(false)
  const { notify } = useToast()

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5050F0]">
            SmartCart / Design System
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E2135]">
            UI Kit & Component Library
          </h1>
          <p className="mt-1 text-sm text-[#7A8398]">
            A quiet, trustworthy visual language adapted for desktop, tablet, and mobile browsers.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowSkeletons((prev) => !prev)}
          >
            {showSkeletons ? 'Hide Skeletons' : 'Preview Skeletons'}
          </Button>
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            Open Dialog
          </Button>
        </div>
      </div>

      {/* Color Palette */}
      <Card>
        <CardHeader
          title="Color Palette"
          subtitle="Brand Indigo, Teal confidence, Deep Ink, and Canvas surface"
        />
        <CardBody>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {PALETTE.map((swatch) => (
              <div key={swatch.hex} className="space-y-2">
                <div
                  className={`flex h-20 items-end rounded-2xl p-3 text-xs font-bold ${swatch.textClass}`}
                  style={{ backgroundColor: swatch.hex }}
                >
                  {swatch.hex}
                </div>
                <p className="text-xs font-semibold text-[#1E2135]">{swatch.name}</p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Buttons, Badges & Toasts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Buttons & Toast Feedback" subtitle="Primary, secondary, teal, ghost & loading states" />
          <CardBody className="space-y-4">
            <div className="flex flex-wrap gap-2.5">
              <Button
                leftIcon={<Sparkles className="h-4 w-4" />}
                onClick={() =>
                  notify({
                    title: 'Match updated',
                    message: 'SmartCart AI refreshed recommendations.',
                    tone: 'success',
                  })
                }
              >
                Find my matches
              </Button>
              <Button
                variant="secondary"
                leftIcon={<Scale className="h-4 w-4" />}
                onClick={() =>
                  notify({
                    title: 'Comparison ready',
                    message: 'Side-by-side matrix queued.',
                    tone: 'info',
                  })
                }
              >
                Compare products
              </Button>
              <Button
                variant="teal"
                leftIcon={<Bell className="h-4 w-4" />}
                onClick={() =>
                  notify({
                    title: 'Price alert preview',
                    message: 'We will notify you when the price drops.',
                    tone: 'warning',
                  })
                }
              >
                Track price
              </Button>
              <Button variant="ghost">Cancel</Button>
              <Button variant="primary" loading>
                Syncing
              </Button>
            </div>

            <div className="border-t border-[#ECEFF8] pt-4">
              <p className="mb-2.5 text-xs font-semibold text-[#7A8398]">
                Semantic Decision & Status Badges
              </p>
              <div className="flex flex-wrap gap-2">
                <DecisionBadge tag="BUY" />
                <DecisionBadge tag="CONSIDER" />
                <DecisionBadge tag="WAIT" />
                <MatchBadge percentage={94} />
                <StockBadge available />
                <StockBadge available={false} />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Inputs & Controls" subtitle="Accessible focus states and validation styling" />
          <CardBody className="space-y-4">
            <Input
              label="AI Need Search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder='Try "Best phone under ₹25,000 with a good camera"'
              leftIcon={<Search className="h-4 w-4" />}
              helperText="Supports budget ceilings, category keywords, and specs."
            />
            <Select
              label="Category Filter"
              value={categoryValue}
              onChange={(e) => setCategoryValue(e.target.value)}
              options={[
                { label: 'All Categories', value: 'All' },
                { label: 'Mobiles', value: 'Mobiles' },
                { label: 'Laptops', value: 'Laptops' },
                { label: 'Audio', value: 'Audio' },
                { label: 'Fashion', value: 'Fashion' },
                { label: 'Home Appliances', value: 'Home Appliances' },
              ]}
            />
          </CardBody>
        </Card>
      </div>

      {/* Product Cards & Table */}
      {showSkeletons ? (
        <DashboardSkeleton />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            {SAMPLE_PRODUCTS.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={() =>
                  notify({ title: product.name, message: 'Sample card clicked.', tone: 'info' })
                }
                onCompare={() =>
                  notify({ title: 'Compare', message: `Added ${product.name}`, tone: 'success' })
                }
              />
            ))}
          </div>

          <div className="space-y-4 lg:col-span-7">
            <DataTable
              columns={COMPARISON_COLUMNS}
              rows={SAMPLE_COMPARISON}
              rowKey={(r) => r.spec}
              highlightRow={(r) => r.spec === 'Value Score (/10)'}
            />
            <EmptyState
              icon={<Tag className="h-5 w-5" />}
              title="No fabricated price history"
              description="Empty states clearly communicate when genuine marketplace observations are not yet recorded."
            />
          </div>
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Target Price Alert"
        subtitle="Example accessible modal component"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setDialogOpen(false)
                notify({ title: 'Dialog confirmed', tone: 'success' })
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-[#7A8398]">
          Reusable dialogs support Escape-key dismissal, backdrop blur, header subtitles, and aligned footer actions.
        </p>
      </Dialog>
    </div>
  )
}
