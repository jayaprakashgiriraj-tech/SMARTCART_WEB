import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { DashboardSkeleton } from '../components'
import { AppLayout, AuthLayout } from '../layouts'
import { ProtectedRoute } from './ProtectedRoute'

const AiAssistantPage = lazy(() =>
  import('../pages/AiAssistantPage').then((m) => ({ default: m.AiAssistantPage })),
)
const AiReviewAnalyzerPage = lazy(() =>
  import('../pages/AiReviewAnalyzerPage').then((m) => ({ default: m.AiReviewAnalyzerPage })),
)
const ComparePage = lazy(() =>
  import('../pages/ComparePage').then((m) => ({ default: m.ComparePage })),
)
const DiscoverPage = lazy(() =>
  import('../pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage })),
)
const EditProfilePage = lazy(() =>
  import('../pages/EditProfilePage').then((m) => ({ default: m.EditProfilePage })),
)
const ForgotPasswordPage = lazy(() =>
  import('../pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
)
const HomePage = lazy(() =>
  import('../pages/HomePage').then((m) => ({ default: m.HomePage })),
)
const LoginPage = lazy(() =>
  import('../pages/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const PreferencesPage = lazy(() =>
  import('../pages/PreferencesPage').then((m) => ({ default: m.PreferencesPage })),
)
const PriceTrackingPage = lazy(() =>
  import('../pages/PriceTrackingPage').then((m) => ({ default: m.PriceTrackingPage })),
)
const ProductDetailPage = lazy(() =>
  import('../pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
)
const ProfilePage = lazy(() =>
  import('../pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
)
const SavedDecisionsPage = lazy(() =>
  import('../pages/SavedDecisionsPage').then((m) => ({ default: m.SavedDecisionsPage })),
)
const SearchPage = lazy(() =>
  import('../pages/SearchPage').then((m) => ({ default: m.SearchPage })),
)
const SignUpPage = lazy(() =>
  import('../pages/SignUpPage').then((m) => ({ default: m.SignUpPage })),
)
const SmarterChoicePage = lazy(() =>
  import('../pages/SmarterChoicePage').then((m) => ({ default: m.SmarterChoicePage })),
)
const UiKitShowcasePage = lazy(() =>
  import('../pages/UiKitShowcasePage').then((m) => ({ default: m.UiKitShowcasePage })),
)
const WelcomePage = lazy(() =>
  import('../pages/WelcomePage').then((m) => ({ default: m.WelcomePage })),
)
const WhyThisFitsPage = lazy(() =>
  import('../pages/WhyThisFitsPage').then((m) => ({ default: m.WhyThisFitsPage })),
)

export function AppRouter() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Routes>
        {/* Onboarding & Authentication Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/welcome" element={<WelcomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Main Responsive Application Shell */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/ai-assistant" element={<AiAssistantPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/product/:id/why-this-fits" element={<WhyThisFitsPage />} />
          <Route path="/product/:id/reviews" element={<AiReviewAnalyzerPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/compare/summary" element={<SmarterChoicePage />} />
          <Route path="/saved" element={<SavedDecisionsPage />} />
          <Route path="/price-tracking" element={<PriceTrackingPage />} />
          <Route path="/price-tracking/:id" element={<PriceTrackingPage />} />
          <Route
            path="/preferences"
            element={
              <ProtectedRoute>
                <PreferencesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute>
                <EditProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="/ui-kit" element={<UiKitShowcasePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
