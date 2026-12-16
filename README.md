# SmartCart AI — React Web Application

SmartCart AI is a cross-platform AI-assisted shopping decision platform consisting of an existing Android application (`SMARTCART`), a centralized PHP REST backend (`smartcart_backend`) backed by MySQL (`smart_cart`), a local CPU-based Python FastAPI ML service (`ml_service`), and this responsive React + Vite + TypeScript web application (`SMARTCART_WEB`).

---

## 1. Project Overview

SmartCart AI helps shoppers discover products by need, compare alternatives side by side, track historical marketplace prices with drop alerts, analyze product reviews, and interact with a local NLP shopping assistant — all synchronized against a single MySQL database so actions taken on Web or Android appear seamlessly across both platforms.

---

## 2. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Web Frontend** | React 19.3, TypeScript, Vite 8.4, Tailwind CSS 4.3, React Router DOM 7.18, Axios, Lucide React |
| **Android App** | Kotlin, Jetpack Compose, `HttpURLConnection` (`AuthNetworkClient.kt`, `MlNetworkClient.kt`) |
| **PHP Backend** | PHP 8.2 (XAMPP / Apache), PDO & `mysqli` |
| **Database** | MySQL (`smart_cart`) |
| **Local AI / ML** | Python 3.11, FastAPI + Uvicorn (`port 8000`), Scikit-learn (TF-IDF, Logistic Regression, KNN, Random Forest Regressor) |

---

## 3. System Architecture

```text
+--------------------------+       +-------------------------------+
|   Android App (Kotlin)   |       |   React + Vite Web App        |
|  AuthNetworkClient.kt    |       |  /api/*  -> PHP Backend       |
|  MlNetworkClient.kt      |       |  /ml/*   -> FastAPI ML (8000) |
+------------+-------------+       +---------------+---------------+
             |                                     |
             +------------------+------------------+
                                |
          +---------------------+---------------------+
          |                                           |
          v                                           v
+-----------------------------+         +-----------------------------+
| PHP REST API (Apache)       |         | Python FastAPI ML Service   |
| /smartcart_backend/*.php    |         | http://127.0.0.1:8000       |
+--------------+--------------+         +--------------+--------------+
               |                                       |
               v                                       v
+-----------------------------+         +-----------------------------+
| MySQL Database: smart_cart  |         | Local Joblib Models & CSVs  |
| (users, products, cart,     |         | (ml_service/models &        |
|  wishlist, price_tracking,  |         |  ml_service/datasets)       |
|  user_preferences, etc.)    |         +-----------------------------+
+-----------------------------+
```

---

## 4. Folder Structure (`SMARTCART_WEB`)

```text
SMARTCART_WEB/
├── .env                        # Local environment variables (not committed with secrets)
├── .env.example                # Environment variable template
├── index.html
├── package.json
├── vite.config.ts              # Dev server & /api, /uploads, /ml proxy configuration
└── src/
    ├── assets/                 # Static assets
    ├── components/             # Reusable UI primitives (Button, Card, Dialog, DataTable, ProductCard, Skeleton, Toast, Nav)
    ├── hooks/                  # useAuth, useToast, useDashboardData, useBackendHealth
    ├── layouts/                # AppLayout (sidebar, header, mobile bottom tabs) & AuthLayout
    ├── pages/                  # Lazy-loaded route pages (19 pages)
    ├── routes/                 # AppRouter (React.lazy + Suspense) & ProtectedRoute
    ├── services/               # apiClient, authService, catalogService, dashboardService, priceTrackingService, profileService, userActionsService, mlService
    ├── store/                  # AuthContext & sessionStore
    ├── types/                  # TypeScript API & domain interfaces
    └── utilities/              # Currency formatting & helpers
```

---

## 5. Android & Web Feature Comparison

| Feature / Flow | Android Screen(s) | Web Route & Page | Status |
| :--- | :--- | :--- | :--- |
| **Welcome / Onboarding** | `SplashScreen.kt`, `OnboardingScreen.kt` | `/welcome` (`WelcomePage`) | Implemented |
| **Sign In / Sign Up / Reset Password** | `LoginScreen.kt`, `SignUpScreen.kt`, `ForgotPasswordScreen.kt` | `/login`, `/signup`, `/forgot-password` | Implemented |
| **Home Dashboard** | `HomeScreen.kt` | `/` (`HomePage`) | Implemented |
| **Need-Based Discovery** | `DiscoverScreen.kt` | `/discover` (`DiscoverPage`) | Implemented |
| **Search & Filters** | `SearchScreen.kt`, `SearchResultsScreen.kt` | `/search` (`SearchPage` with 350ms debounce) | Implemented |
| **Product Detail & Overview** | `ProductDetailScreen.kt`, `FullProductOverviewScreen.kt` | `/product/:id` (`ProductDetailPage`) | Implemented |
| **Why This Fits** | `WhyThisFitsScreen.kt` | `/product/:id/why-this-fits` (`WhyThisFitsPage`) | Implemented |
| **AI Review Analyzer** | `AiReviewAnalyzerScreen.kt` | `/product/:id/reviews` (`AiReviewAnalyzerPage`) | Implemented |
| **Smart Comparison & Verdict** | `SmartComparisonScreen.kt`, `CompareProductSheet.kt`, `SmarterChoiceScreen.kt` | `/compare`, `/compare/summary` | Implemented |
| **Saved, Wishlist & Cart** | `SavedDecisionsScreen.kt` | `/saved` (`SavedDecisionsPage`) | Implemented |
| **Price Tracking & Alerts** | `PriceTrackingScreen.kt`, `CommunityPriceSubmissionSheet.kt` | `/price-tracking`, `/price-tracking/:id` | Implemented |
| **Preferences** | `PreferencesScreen.kt` | `/preferences` (`PreferencesPage`) | Implemented |
| **Profile & Edit Profile + Photo Upload** | `ProfileScreen.kt`, `EditProfileScreen.kt` | `/profile`, `/profile/edit` | Implemented |
| **AI Studio (Assistant, ML Search, Price Forecast, Classifier)** | `MlNetworkClient.kt` integrations | `/ai-assistant` (`AiAssistantPage`) | Implemented |
| **UI Component Kit** | `UiKitScreen.kt` | `/ui-kit` (`UiKitShowcasePage`) | Implemented |

---

## 6. API Integration Documentation

### PHP Backend Endpoints (`/api/*` → `http://127.0.0.1/smartcart_backend`)
- **Authentication**: `auth/signup.php`, `auth/login.php`, `auth/logout.php`, `auth/profile.php`, `auth/update_profile.php`, `auth/upload_profile.php`, `auth/reset_password.php`
- **Dashboard & Catalog**: `dashboard/home_stats.php`, `products/list.php`, `products/categories.php`, `products/discover.php`, `products/search.php`, `products/detail.php`, `products/compare_stores.php`, `products/recommendations.php`
- **AI Decision Endpoints (PHP)**: `ai/compare.php`, `ai/review_analyzer.php`, `ai/why_this_fits.php`
- **User Actions**: `cart/add.php`, `cart/list.php`, `cart/remove.php`, `wishlist/toggle.php`, `wishlist/list.php`, `comparisons/save.php`, `comparisons/saved.php`, `comparisons/remove.php`
- **Preferences & Price Tracking**: `preferences/get.php`, `preferences/save.php`, `price_tracking/history.php`, `price_tracking/set_alert.php`, `price_tracking/get_alert.php`, `price_tracking/list_alerts.php`, `price_tracking/remove_alert.php`, `price_tracking/submit_observation.php`

### Local Python ML Endpoints (`/ml/*` → `http://127.0.0.1:8000`)
- `GET /api/health` — Engine status and loaded model readiness
- `POST /api/assistant/chat` — Multi-turn shopping dialog manager (`session_id`, `message`, `user_id`)
- `POST /api/search` & `GET /api/search/autocomplete` — TF-IDF semantic product retrieval
- `GET /api/prices/{product_id}` — Historical pricing + 7-day forecast (`estimated_range`, `price_trend`)
- `POST /api/classify` — TF-IDF + Logistic Regression product category classifier
- `POST /api/cart/analyze` & `GET /api/recommendations/{user_id}` — Cart optimization & hybrid recommendations

---

## 7. Database Integration Overview

Both Android and Web share the single MySQL database `smart_cart` configured in `C:\xampp\htdocs\smartcart_backend\config\db.php`:
- `users`, `user_auth_tokens`, `user_preferences`
- `products`, `categories`, `product_needs`, `store_platform_prices`
- `cart`, `wishlist`, `saved_comparisons`, `shopping_history`
- `price_tracking`, `price_history`, `marketplace_price_history`, `user_price_submissions`, `price_alert_events`, `ai_reviews`

---

## 8. AI, SLM & ML Integration Details

- **No External LLM API Keys**: SmartCart uses a 100% local CPU-based Python FastAPI service (`C:\Users\admin\AndroidStudioProjects\SMARTCART\ml_service`) with `<80 MB` active resident memory.
- **Capabilities**:
  - Scikit-learn intent classification (`search_products`, `compare_products`, `recommend_alternatives`, `explain_specs`, `clarification_requested`) with `SPEC_KNOWLEDGE_BASE` plain-English spec explanations (`AMOLED`, `OLED`, `OIS`, `ANC`, `120Hz`, `Inverter`, etc.).
  - TF-IDF + typo-tolerant search retrieval and NLU slot extraction (`category`, `max_budget`, `brand`, `purpose`).
  - Random Forest Regressor 7-day price trend estimation (`forecast.estimated_range`, `forecast.price_trend`) with explicit statistical disclaimers.
  - TF-IDF + Logistic Regression product categorization (`Mobiles`, `Laptops`, `Audio`, `Fashion`, `Home Appliances`).

---

## 9. Installation & Execution Instructions

### Prerequisites
- Node.js & npm
- XAMPP (Apache + MySQL running with `smart_cart` database imported and `C:\xampp\htdocs\smartcart_backend` in place)
- Optional (for `/ai-assistant`): Python 3.11 environment bundled at `C:\Users\admin\AndroidStudioProjects\SMARTCART\python311`

### Start Services
1. Start **Apache** and **MySQL** in XAMPP.
2. Start the local **ML Service** (for `/ai-assistant`):
   ```powershell
   cd C:\Users\admin\AndroidStudioProjects\SMARTCART\ml_service
   ..\python311\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
   ```
3. Install dependencies and start the **React Web App**:
   ```powershell
   cd C:\Users\admin\Desktop\SMARTCART_WEB
   npm install
   npm run dev -- --port 5173 --host 127.0.0.1
   ```
4. Open `http://127.0.0.1:5173`.

---

## 10. Environment Variable Configuration

Create `.env` in `C:\Users\admin\Desktop\SMARTCART_WEB` (see `.env.example`):

```env
VITE_APP_NAME=SmartCart AI
VITE_API_BASE_URL=/api
VITE_PHP_BACKEND_URL=http://127.0.0.1/smartcart_backend
VITE_ML_BASE_URL=/ml
VITE_ML_SERVICE_URL=http://127.0.0.1:8000
```

---

## 11. Production Deployment Instructions

1. Build the optimized production bundle:
   ```powershell
   npm run build
   ```
   Output is generated in `dist/` with route-based code-split JS chunks.
2. Serve `dist/` via Nginx/Apache (with SPA fallback to `index.html`), and configure reverse proxies for `/api` → PHP backend, `/uploads` → PHP `uploads/`, and `/ml` → FastAPI `ml_service`.

---

## 12. Testing & Verification Report

- **Production Build**: `tsc -b && vite build` passed with exit code `0` (`dist/index.html`, `374.84 kB` main JS chunk + 19 lazy-loaded route chunks).
- **Route Verification**: All 20 routes (`/`, `/discover`, `/search`, `/ai-assistant`, `/product/1`, `/product/1/why-this-fits`, `/product/1/reviews`, `/compare`, `/compare/summary`, `/saved`, `/price-tracking`, `/price-tracking/1`, `/preferences`, `/profile`, `/profile/edit`, `/ui-kit`, `/welcome`, `/login`, `/signup`, `/forgot-password`) verified returning HTTP `200`.
- **Cross-Platform Integration**: Verified with an isolated synthetic account (`userId=27`, cleaned up afterward):
  - Signup via Web → Login via Android (`sameUser=True`)
  - Create Cart, Wishlist, and Price Alert via Web → Read via Android (`cartItems=2`, `wishCount=1`, `alertCount=1`)
  - Update Profile & Preferences via Android → Read via Web (`name="Android Updated Name"`, `audioBudget=6500`, `categories=Mobiles,Audio`)
  - Profile photo upload via Web `/api/auth/upload_profile.php` → Accessible via both Web `/uploads/...` (`200`) and Android `/smartcart_backend/uploads/...` (`200`)
  - Shared AI session state across Web `/ml/api/assistant/chat` and Android `:8000/api/assistant/chat`

---

## 13. Known Limitations

- `/ai-assistant` requires the local Python `ml_service` process running on port `8000`; when offline, the UI displays an offline indicator and Retry button.
- `oxlint` (`npm run lint`) is blocked by Windows Application Control policy on this workstation; TypeScript (`tsc -b`) and Vite production builds (`vite build`) pass cleanly.
- Browser-level automated E2E click tests (Playwright/Cypress) were not run; verification was performed via TypeScript compilation, Vite production build, HTTP route checks, and live end-to-end API/database integration calls.
