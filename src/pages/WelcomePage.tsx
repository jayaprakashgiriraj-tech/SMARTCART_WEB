import { ArrowRight, CheckCircle2, Scale, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, CardBody } from '../components'

const SLIDES = [
  {
    eyebrow: 'MADE FOR YOUR NEEDS',
    title: 'Find Products That Match Your Needs',
    description:
      'Tell us what matters. We turn your budget, priorities, and everyday needs into a focused shortlist.',
    icon: Sparkles,
  },
  {
    eyebrow: 'LESS RESEARCH. MORE CLARITY.',
    title: 'Compare Products Intelligently',
    description:
      'See the differences that actually matter to you—not just a longer wall of specifications.',
    icon: Scale,
  },
  {
    eyebrow: 'A REASON BEHIND EVERY SCORE',
    title: 'Make Confident Buying Decisions',
    description:
      'Understand the pros, the compromises, and the real price history before you make your next move.',
    icon: CheckCircle2,
  },
]

export function WelcomePage() {
  const [step, setStep] = useState(0)
  const navigate = useNavigate()
  const slide = SLIDES[step]
  const Icon = slide.icon

  const handleNext = () => {
    if (step < SLIDES.length - 1) {
      setStep((prev) => prev + 1)
    } else {
      navigate('/login')
    }
  }

  return (
    <Card className="animate-slide-up">
      <CardBody className="space-y-6 p-7">
        <div className="flex items-center justify-between">
          <Badge tone="indigo">
            Step {step + 1} of {SLIDES.length}
          </Badge>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-xs font-semibold text-[#7A8398] hover:text-[#1E2135] cursor-pointer"
          >
            Skip
          </button>
        </div>

        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF0FF] text-[#5050F0]">
          <Icon className="h-8 w-8" />
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5050F0]">
            {slide.eyebrow}
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#1E2135]">
            {slide.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#7A8398]">
            {slide.description}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {SLIDES.map((s, idx) => (
            <button
              key={s.eyebrow}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === step ? 'w-7 bg-[#5050F0]' : 'w-2 bg-[#E2E6F5]'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
          <Button
            fullWidth
            size="lg"
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={handleNext}
          >
            {step < SLIDES.length - 1 ? 'Next' : 'Sign in or Create Account'}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/')}
          >
            Browse
          </Button>
        </div>
      </CardBody>
    </Card>
  )
}
