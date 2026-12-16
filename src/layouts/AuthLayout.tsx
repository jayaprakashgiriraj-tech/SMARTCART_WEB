import { CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { SmartCartLogo } from '../components/SmartCartLogo'

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: 'AI Fit & Sentiment Clarity',
    text: 'Budget matching, routine reasoning, and structured pros/cons grounded in real catalog specs.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Price Tracking',
    text: 'Genuine marketplace price observations and target drop alerts with zero fabricated history.',
  },
  {
    icon: CheckCircle2,
    title: 'Synced Across Android & Web',
    text: 'Shared PHP REST APIs and MySQL database keep your cart, wishlist, comparisons, and alerts in sync.',
  },
]

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#FAFBFF] text-[#1E2135] lg:grid lg:grid-cols-12">
      <section className="hidden lg:flex lg:col-span-5 flex-col justify-between border-r border-[#ECEFF8] bg-white p-10">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <SmartCartLogo className="h-10 w-10" />
            <div>
              <span className="block text-base font-extrabold tracking-tight text-[#1E2135]">
                SmartCart AI
              </span>
              <span className="block text-xs text-[#7A8398]">
                Shop Smarter. Buy Better.
              </span>
            </div>
          </Link>

          <div className="mt-14 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5050F0]">
              Decisions, made clearer
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1E2135]">
              A calmer, smarter way to compare and buy.
            </h1>
            <p className="text-sm leading-relaxed text-[#7A8398]">
              Evaluate specs side-by-side, understand review trade-offs, and track genuine price drops in one place.
            </p>
          </div>

          <div className="mt-10 space-y-5">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#5050F0]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#1E2135]">{item.title}</h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#7A8398]">
                      {item.text}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <p className="text-xs text-[#A0A7B8]">
          SmartCart AI Web · Connected to shared PHP & MySQL backend
        </p>
      </section>

      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2">
              <SmartCartLogo className="h-9 w-9" />
              <span className="text-sm font-extrabold text-[#1E2135]">
                SmartCart AI
              </span>
            </Link>
            <Link
              to="/"
              className="text-xs font-semibold text-[#5050F0] hover:underline"
            >
              Browse catalog
            </Link>
          </div>

          <Outlet />
        </div>
      </main>
    </div>
  )
}
