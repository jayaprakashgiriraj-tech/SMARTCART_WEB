import { ArrowLeft, Save, SlidersHorizontal } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, CardBody, CardHeader, DashboardSkeleton, Input } from '../components'
import { useAuth, useToast } from '../hooks'
import { extractApiError, userActionsService } from '../services'
import type { UserPreferences } from '../types'
import { formatINR } from '../utilities'

const CATEGORY_OPTIONS = ['Audio', 'Mobiles', 'Laptops', 'Fashion', 'Home Appliances']
const PRIORITY_OPTIONS = ['Clear mic', 'Comfort', 'Battery', 'Camera', '5G Speed', 'Gaming']

export function PreferencesPage() {
  const { user } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [prefs, setPrefs] = useState<UserPreferences>({
    categories: ['Audio', 'Mobiles', 'Laptops'],
    audio_budget: 3000,
    feature_priorities: ['Clear mic', 'Comfort', 'Battery'],
    price_drop_alerts: true,
    new_recommendations: false,
    use_shopping_history: true,
  })

  useEffect(() => {
    if (!user?.id) return
    setLoading(true)
    userActionsService
      .getPreferences(user.id)
      .then((res) => {
        if (res.success && res.preferences) setPrefs(res.preferences)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user?.id])

  const toggleItem = (list: string[], value: string) =>
    list.includes(value) ? list.filter((i) => i !== value) : [...list, value]

  const handleSave = async (event: FormEvent) => {
    event.preventDefault()
    if (!user?.id) return
    setSaving(true)
    try {
      await userActionsService.savePreferences(user.id, prefs)
      notify({
        title: 'Preferences Saved',
        message: 'Your recommendations and alerts are updated.',
        tone: 'success',
      })
    } catch (err) {
      notify({ title: 'Save failed', message: extractApiError(err), tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <DashboardSkeleton />

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5050F0] hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      <div>
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Personalization
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#1E2135]">
          Shopping Preferences
        </h1>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader title="Preferred Categories" subtitle="Select categories prioritized in recommendations" />
          <CardBody className="flex flex-wrap gap-2">
            {CATEGORY_OPTIONS.map((cat) => {
              const active = prefs.categories.includes(cat)
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setPrefs((p) => ({ ...p, categories: toggleItem(p.categories, cat) }))
                  }
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#5050F0] text-white'
                      : 'border border-[#ECEFF8] bg-white text-[#7A8398]'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Default Target Budget"
            subtitle={`Current ceiling: ${formatINR(prefs.audio_budget)}`}
          />
          <CardBody className="space-y-3">
            <input
              type="range"
              min={1000}
              max={150000}
              step={500}
              value={prefs.audio_budget}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, audio_budget: Number(e.target.value) }))
              }
              className="w-full accent-[#5050F0]"
            />
            <div className="w-48">
              <Input
                type="number"
                min={500}
                value={String(prefs.audio_budget)}
                onChange={(e) =>
                  setPrefs((p) => ({ ...p, audio_budget: Number(e.target.value) || 0 }))
                }
              />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Feature Priorities" subtitle="What matters most when comparing products" />
          <CardBody className="flex flex-wrap gap-2">
            {PRIORITY_OPTIONS.map((prio) => {
              const active = prefs.feature_priorities.includes(prio)
              return (
                <button
                  key={prio}
                  type="button"
                  onClick={() =>
                    setPrefs((p) => ({
                      ...p,
                      feature_priorities: toggleItem(p.feature_priorities, prio),
                    }))
                  }
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#14B8A6] text-white'
                      : 'border border-[#ECEFF8] bg-white text-[#7A8398]'
                  }`}
                >
                  {prio}
                </button>
              )
            })}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Notifications & History" />
          <CardBody className="space-y-3">
            {[
              { key: 'price_drop_alerts', label: 'Enable price drop alerts' },
              { key: 'new_recommendations', label: 'Notify me on new top AI matches' },
              { key: 'use_shopping_history', label: 'Use search & shopping history for personalization' },
            ].map((toggle) => (
              <label key={toggle.key} className="flex items-center justify-between text-sm text-[#1E2135]">
                <span>{toggle.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(prefs[toggle.key as keyof UserPreferences])}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, [toggle.key]: e.target.checked }))
                  }
                  className="h-4 w-4 rounded accent-[#5050F0]"
                />
              </label>
            ))}
          </CardBody>
        </Card>

        <Button type="submit" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
          {saving ? 'Saving...' : 'Save Preferences'}
        </Button>
      </form>
    </div>
  )
}
