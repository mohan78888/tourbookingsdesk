# TourHelpDesk — Complete Project Documentation & Architecture Note

> Comprehensive technical and functional analysis of the `d:\Tour` web application (`TourHelpDesk` / `Tour Help Desk Inc.`), covering architecture, business model, backend APIs, database models, external integrations, frontend routes, UI components, state/context flows, SEO, and observed codebase findings.

---

## 1. Project Overview & Business Model

**TourHelpDesk** (`https://tourhelpdesk.com`, legal entity **Tour Help Desk Inc.**, British Columbia Registration `#1578191`, address `7952, Graham Ave, Burnaby, BC, V3N1V9 Canada`) is a full-stack online travel booking and 24/7 travel concierge platform.

### Core Value Proposition
The platform uses a **hybrid online + offline concierge model**:
1. **Live Online Search & Comparison**: Users search live flights and hotels, apply client-side filters/sorting, inspect flight fare breakdowns and Special Service Requests (meals, baggage, wheelchair), and view multi-currency converted prices.
2. **Concierge Booking Request & Offline Phone Desk**:
   - For **flights**, rather than charging a credit card online, the frontend submits a **Flight Booking Request** (`POST /api/flights/booking-request`), stores it in MongoDB (`PENDING`), sends automated confirmation/alert emails to the customer and admin team, and directs the traveler to wait for a call or call the 24/7 toll-free booking desk (`+1 (888) 791-8007`).
   - Secondary categories (Cruises, Trains, Activities, Insurance, Visa, App, Multi-City Flights, and unpublished offline airfares) promote phone-based concierge bookings via toast notifications, banners, and promotional popups.

### Key Brand Contacts (Defined Across Config, SEO, & Email Templates)
- **Website**: `https://tourhelpdesk.com`
- **24/7 Toll-Free Hotline**: `+1 (888) 791-8007` (`tel:18887918007`)
- **Emails Referenced**:
  - `info@TourHelpDesk.com` (`CONTACT_INFO.SUPPORT_EMAIL` in `frontend/src/constants/config.ts`)
  - `legal@tourhelpdesk.com` (`CONTACT_INFO.LEGAL_EMAIL` in `frontend/src/constants/config.ts`)
  - `support@tourhelpdeskinc.com` (in `layout.tsx`, `llms.txt`, `emailService.ts`)
  - `care@tourhelpdesk.com` (in `ContactUsPage.tsx`, `CustomerService.tsx`, `CreditCardVerificationPage.tsx`)
  - `Tour Help Desk <noreply@tourhelpdesk.com>` (default `EMAIL_FROM` in `backend/src/config/env.ts`)

---

## 2. High-Level Repository Structure

```text
d:\Tour/
├── backend/
│   ├── node_modules/              # Installed dependencies (note: package.json/tsconfig.json/.env missing in root)
│   └── src/
│       ├── app.ts                 # Express app setup, middleware, route mounting, 404 & error handlers
│       ├── server.ts              # DNS override, DB connection, HTTP listen, graceful shutdown
│       ├── config/                # Zod env schema, MongoDB connection pool, Pino logger
│       ├── constants/             # Global airport dataset (airports.data.ts) & airline code/name helpers
│       ├── controllers/           # Route handlers for AI, Auth, Flights, Hotels
│       ├── middleware/            # Security (CORS/Helmet/MongoSanitize), JWT Auth, Rate limiters, Idempotency, Zod validation
│       ├── models/                # Mongoose schemas: User, FlightBookingRequest
│       ├── routes/                # Express routers: health, auth, flights, hotels, ai, currency
│       ├── services/              # Flyshop GDS (Air & Hotel), Gemini AI, Resend Email, Google OAuth, Airport search
│       ├── utils/                 # AppError, CacheStore (Redis + LRU fallback), Date/IATA helpers, Response helpers
│       └── validators/            # Zod request-body validation schemas
│
└── frontend/
    ├── netlify.toml               # Netlify build config (`npm run build`, `.next`, `@netlify/plugin-nextjs`)
    ├── next.config.ts             # Image optimization, `/Images/*` cache headers, `/api/*` proxy rewrites
    ├── package.json               # Next.js 16.2.9, React 19.2.4, Tailwind CSS v4, Framer Motion, Lucide, Google OAuth
    ├── public/                    # WebP travel images, brand logos/icons, manifest, llms.txt
    └── src/
        ├── app/                   # Next.js App Router pages, layouts, robots.ts, sitemap.ts, `/api/currency/rates`
        ├── components/            # Page views, search forms, modals, carousels, layout shells, cookie consent UI
        ├── constants/             # Site/contact/nav config, static flight offers/FAQs/destinations, image paths
        ├── context/               # ThemeContext, ToastContext, CookieConsentContext
        ├── hooks/                 # useCopyToClipboard, useHorizontalScroll
        ├── lib/                   # Currency conversion (`currency.ts`), `cn()` & `formatCurrency()` (`utils.ts`)
        ├── services/              # Frontend API clients (auth, flights, hotels, gemini)
        ├── middleware.ts.bak      # Disabled Next.js middleware backup
        └── types.ts               # Shared TypeScript interfaces (Flight, Hotel, SSR, SearchParams, PassengerInfo, etc.)
```

---

## 3. System Architecture & Request Flow

```text
+-------------------------------------------------------------------+
|                     Next.js Frontend (Port 3000)                  |
|  App Router Pages + Client Components + Theme/Toast/Cookie State  |
+---------------------------+---------------------------------------+
                            |
        +-------------------+-------------------+
        | Localhost: direct http://localhost:5000/api (auth/flight/hotel)
        | Prod / Relative: /api/* -> Next.js rewrite (next.config.ts)
        | Exception: GET /api/currency/rates handled by Next.js Route Handler
        v
+-------------------------------------------------------------------+
|                  Express Backend API (Port 5000)                  |
|  Compression -> Pino HTTP -> Security/CORS -> RateLimit -> Routes |
+--+----------+-------------+--------------+--------------+---------+
   |          |             |              |              |
   v          v             v              v              v
MongoDB   Redis / LRU   Flyshop GDS    Google Gemini   Resend API
(Users,   In-Memory     (Air_Search,   (@google/genai  (Welcome,
Flight    Cache &       Air_Reprice,   chat + SSE      Reset PW,
Booking   Idempotency)  Air_GetSSR,    streaming)      Booking
Requests)               Hotels UAT)                    Alerts)
```

### API Base Resolution Behavior in Frontend
- `frontend/next.config.ts` proxies `/api/:path*` to `http://localhost:5000/api/:path*` in development and `${process.env.BACKEND_API_URL || 'http://localhost:5000'}/api/:path*` in production.
- `authService.ts` and `flightService.ts` detect `localhost` / `127.0.0.1` in the browser and try `http://localhost:5000/api/...` first with fallback to `/api/...` (`submitFlightBookingRequest` tries `/api/...` first in production, then `http://localhost:5000/api/...`).
- `hotelService.ts` calls `http://localhost:5000/api` on localhost, and `process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'` otherwise.
- `gemini.ts` and `lib/currency.ts` always call relative `/api/...` paths.
- `frontend/src/app/api/currency/rates/route.ts` implements `GET /api/currency/rates` directly inside Next.js, which shadows `backend/src/routes/currencyRoutes.ts` when called via `/api/currency/rates`.

---

## 4. Backend Deep Dive (`backend/src/`)

### 4.1 Bootstrapping, Environment & Database
- **Server Boot (`server.ts`)**:
  - Overrides Node DNS servers to `['8.8.8.8', '8.8.4.4', '1.1.1.1']` to avoid Windows/ISP UDP SRV lookup refusals (e.g., MongoDB Atlas `mongodb+srv://`).
  - Calls `connectDB()`, listens on `env.PORT` (default `5000`), and attaches `SIGTERM`/`SIGINT` handlers for graceful HTTP server and Mongoose shutdown.
  - Sector pre-caching (`preCachePopularRoutes`) is commented out.
- **Environment Validation (`config/env.ts`)**:
  - Uses Zod (`envSchema`) to validate environment variables at startup; fails fast if required variables are missing:
    - **Required**: `JWT_SECRET`, `MONGO_URI`, `FLYSHOP_USER_ID`, `FLYSHOP_PASSWORD`.
    - **Optional / Defaulted**: `PORT` (`5000`), `NODE_ENV` (`development`), `JWT_EXPIRE` (`7d`), `DB_MAX_POOL_SIZE` (`30`), `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAIL`, `EMAIL_LOGO_URL`, `GEMINI_API_KEY`, `CURRENCYFREAKS_API_KEY`, `FLYSHOP_BASE_URL`, `FLYSHOP_HOTEL_URL`, `FLYSHOP_TRADE_URL`, `FRONTEND_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `REDIS_URL`.
- **Database (`config/database.ts`)**:
  - Connects to MongoDB via Mongoose with `maxPoolSize: env.DB_MAX_POOL_SIZE` (default 30), `minPoolSize: 5`, `serverSelectionTimeoutMS: 10000`, `socketTimeoutMS: 45000`. Logs errors without crashing the server if connection fails.

### 4.2 Middleware & Infrastructure (`middleware/` & `utils/`)
- **Security (`middleware/security.ts`)**:
  - Disables `x-powered-by`; trusts first proxy (`app.set('trust proxy', 1)` in `app.ts`).
  - **CORS**: Allows no-origin requests, hardcoded local/VPS/production domains (`tourhelpdesk.com`, `tourhelpdeskinc.com`, `91.108.104.138`, plus subdomains), `FRONTEND_URL` entries, and local network/localhost origins in `development` mode. Allows credentials and `Idempotency-Key` headers.
  - **Body Parsing & Sanitization**: `500kb` JSON/URL-encoded limits; runs `express-mongo-sanitize` on `req.body` and `req.params` (avoiding `req.query` mutation for Express 5 compatibility).
  - **Headers**: `helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } })`.
  - **HTTP Compression & Logging**: `compression()` + `pino-http` (`app.ts`). Sets `Cache-Control: public, max-age=300` on `GET` requests except `/api/auth` and `/api/user`.
- **Rate Limiting (`middleware/rateLimiter.ts`)**:
  - `apiLimiter`: 100 requests / 15 min across `/api`.
  - `authLimiter`: 60 failed requests / 15 min (`skipSuccessfulRequests: true`).
  - `passwordResetLimiter`: 5 requests / 15 min.
  - `aiLimiter`: 20 requests / 15 min.
  - `flightSearchLimiter`: 20 requests / 1 min.
  - `hotelSearchLimiter`: 30 requests / 1 min.
- **Caching (`utils/cache.ts`)**:
  - `ICacheStore` interface backed by `RedisCacheStore` (`ioredis`) if `REDIS_URL` is configured, automatically falling back to `InMemoryCacheStore` (500-key LRU map with 60-second expired-key pruning).
- **Idempotency (`middleware/idempotency.ts`)**:
  - Reads `Idempotency-Key`, `X-Idempotency-Key`, or `req.body.idempotencyKey` (8–128 chars, `[A-Za-z0-9_\-.:]+`).
  - Stores `PENDING` lock (60s TTL -> returns `409 Conflict` with `Retry-After: 2`) and `COMPLETED` response (`900s` TTL -> replays with `X-Idempotency-Replayed: true`). Deletes lock on 4xx/5xx and fails open on cache errors.
- **JWT Auth (`middleware/auth.ts`)**:
  - `extractToken` checks `req.cookies.token`, raw `Cookie` header (`token=...`), or `Authorization: Bearer <token>`.
  - `authMiddleware` verifies via `env.JWT_SECRET` and attaches `req.user`. `adminMiddleware` checks `req.user?.role === 'admin'`.

### 4.3 Database Models (`models/`)
1. **`User` (`models/User.ts`)**:
   - Fields: `firstName`, `lastName`, `email` (unique, lowercase, indexed), `password` (`select: false`, required when `authProvider === 'local'`, hashed via `bcrypt` salt rounds 10 in `pre('save')`), `googleId` (sparse index), `authProvider` (`'local' | 'google'`), `avatar`, `profileImage`, `role` (`'user' | 'admin'`), `isEmailVerified`, `lastLogin`, `resetPasswordToken` (`select: false`, SHA-256 hashed), `resetPasswordExpire` (`select: false`), timestamps.
2. **`FlightBookingRequest` (`models/FlightBookingRequest.ts`)**:
   - Fields: `requestId` (`BR-FL-YYYYMMDD-HEX`, unique), `customer` (`name`, `email`, `mobile`), `flight` (`airline`, `flightNumber`, `origin`, `destination`, `departureTime`, `arrivalTime`, `duration`, `travelDate`, `returnDate`, `travelClass`, `price`, `currency`, `stops`), `passengers[]` (`paxType`: Adult/Child/Infant, `title`, `firstName`, `lastName`, `gender`, `age`, `dob`, `passportNumber`, `nationality`), `passengerCount`, `remarks`, `status` (`PENDING` | `CONTACTED` | `CONFIRMED` | `CANCELLED`), `ipAddress`, `idempotencyKey` (unique sparse index), timestamps.

### 4.4 Backend API Endpoints

| Route Prefix | Endpoint | Method | Middleware / Protections | Purpose |
|---|---|---|---|---|
| `/` & `/api` | `/health` | `GET` | `apiLimiter` (on `/api`) | Uptime, MongoDB state, Node RSS/heap memory metrics |
| `/` & `/api` | `/status` | `GET` | `apiLimiter` (on `/api`) | Server & MongoDB connection check |
| `/api/auth` | `/signup` | `POST` | `authLimiter`, `signupSchema` | Creates user, sends welcome email async, sets HttpOnly `token` cookie + returns JWT |
| `/api/auth` | `/login` | `POST` | `authLimiter`, `loginSchema` | Email/password login (`bcrypt`), updates `lastLogin`, sets cookie + returns JWT |
| `/api/auth` | `/google` | `POST` | `authLimiter`, `googleAuthSchema` | Verifies Google ID token (`google-auth-library`), auto-links/creates user, sets cookie + returns JWT |
| `/api/auth` | `/social` | `POST` | `authLimiter`, `socialLoginSchema` | Same verified Google OAuth login/signup handler |
| `/api/auth` | `/logout` | `POST` | — | Clears `token` cookie |
| `/api/auth` | `/forgot-password` | `POST` | `passwordResetLimiter`, `forgotPasswordSchema` | Generates 32-byte token (stored SHA-256 hashed, 15m TTL), sends reset email |
| `/api/auth` | `/reset-password` | `POST` | `passwordResetLimiter`, `resetPasswordSchema` | Verifies token, updates password, clears reset fields, auto-logs in user |
| `/api/auth` | `/profile` | `GET`, `PUT` | `authMiddleware` (+ `updateProfileSchema` on `PUT`) | Fetches or updates `firstName`, `lastName`, `profileImage` |
| `/api/user` | `/profile` | `GET` | `apiLimiter` *(no `authMiddleware`)* | Static placeholder returning `{ success: true, message: 'Secure Profile Data' }` |
| `/api/flights` | `/airports` | `GET`, `POST` | `apiLimiter` | Multi-tier autocomplete search over `GLOBAL_AIRPORTS` (`airports.data.ts`) |
| `/api/flights` | `/search` | `POST` | `flightSearchLimiter`, `flightSearchSchema` | Live Flyshop `Air_Search` with promise coalescing & 10m cache |
| `/api/flights` | `/reprice` | `POST` | `flightRepriceSchema` | Calls Flyshop `Air_Reprice` to verify real-time fare & seat availability |
| `/api/flights` | `/ssr` | `POST` | `flightSsrSchema` | Calls Flyshop `Air_GetSSR` and groups into `meals`, `baggage`, `wheelchair`, `other` |
| `/api/flights` | `/booking-request` | `POST` | `idempotencyMiddleware` (900s), `flightBookingRequestSchema` | Saves `FlightBookingRequest` in MongoDB, emails customer & admins via Resend |
| `/api/hotels` | `/autocomplete` | `POST` | `hotelSearchLimiter`, `hotelAutocompleteSchema` | Flyshop `HotelSearchbyName` with 15-city `POPULAR_DESTINATIONS` fallback |
| `/api/hotels` | `/search` | `POST` | `hotelSearchLimiter`, `hotelSearchSchema` | Flyshop `HotelSearch` (30m cache) with `generateSmartHotels` fallback |
| `/api/hotels` | `/details` | `POST` | `hotelDetailsSchema` | Flyshop `HotelDetails` with fallback room/amenity data |
| `/api/hotels` | `/cancellation-policy` | `POST` | — | Returns static 48-hour free cancellation policy |
| `/api/hotels` | `/temp-booking` | `POST` | `authMiddleware`, `idempotencyMiddleware` (900s), `hotelTempBookingSchema` | Returns generated `HTB_<timestamp>` hold reference |
| `/api/hotels` | `/ticket` | `POST` | `authMiddleware`, `idempotencyMiddleware` (900s), `hotelTicketSchema` | Returns generated `VOUCH_<random>` confirmation |
| `/api/ai` | `/chat` | `POST` | `aiLimiter`, `aiChatSchema` | Synchronous Gemini response (`text`) |
| `/api/ai` | `/chat-stream` | `POST` | `aiLimiter`, `aiChatSchema` | Server-Sent Events (`text/event-stream`) streaming Gemini tokens (`data: {"text":...}`) |
| `/api/currency` | `/rates` | `GET` | `apiLimiter` | CurrencyFreaks API (`USD,INR,EUR,GBP,AED`, 6h cache) with static fallback (10m cache) |

### 4.5 Backend Services Details (`services/`)
- **Flyshop Air GDS (`flightService.ts`)**:
  - Uses `FLYSHOP_AUTH_IP` (default `'91.108.104.138'`), `FLYSHOP_USER_ID`, and `FLYSHOP_PASSWORD`.
  - Distinguishes domestic India (`Travel_Type: 0`) vs international (`Travel_Type: 1`) via `INDIAN_AIRPORTS` set (`utils/date.ts`).
  - Resolves airport names/cities to 3-letter IATA codes via `resolveAirportCode` (`airportService.ts`).
  - Deduplicates concurrent identical searches using `inFlightFlightSearches` Map (promise coalescing) and caches results for 600s under `RAW-FLYSHOP-...`.
  - Airline logos use `https://images.kiwi.com/airlines/64x64/${airlineCode}.png`, and airline codes map via `AIRLINE_CODE_MAP` (`constants/constants.ts`).
  - Also implements `tempBookingLiveFlight` (`Air_TempBooking`) and `issueTicketLiveFlight` (`Air_Ticketing`), though these two endpoints are not registered in `flightRoutes.ts`.
- **Resend Email Service (`emailService.ts`)**:
  - Sends branded HTML + plain-text emails via `Resend`:
    1. `sendWelcomeEmail`
    2. `sendPasswordResetEmail`
    3. `sendFlightBookingCustomerEmail` (explicitly states it is a booking request, not an issued e-ticket)
    4. `sendFlightBookingAdminEmail` (full customer, itinerary, passenger roster, and remarks table sent to `ADMIN_EMAIL`)
  - Automatically retries with `onboarding@resend.dev` if Resend reports an unverified domain error.
- **Gemini AI Travel Assistant (`aiService.ts`)**:
  - Uses `@google/genai` with model fallback chain: `['gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-3-flash-preview']`.
  - Retries up to 2 attempts per model on status `429`, `500`, `503` or `unavailable` errors.
  - Truncates history to the last 10 messages (2000 chars each) and new message to 1000 chars.
  - System instruction enforces natural conversational tone, English/Hinglish matching, Tour Helpdesk exclusivity (no redirecting to competitors), and no hallucinated prices/PNRs.

---

## 5. Frontend Deep Dive (`frontend/src/`)

### 5.1 App Router Pages & Routes (`src/app/`)

| Route | Component / Implementation | Purpose & Notes |
|---|---|---|
| `/` | `app/page.tsx` (`HomeContent`) | Main landing page: `Navbar`, collapsible `Sidebar`, `MobileServiceGrid`, `Hero` multi-tab search, inline `FlightFilterSidebar` + `FlightResults` + `FlightDetails`, `Offers`, `CruiseDestinations`, `TopHotels`, `CarRentals`, `TrendingHolidays`, `OutdoorActivities`, `ExploreFlightsByAirline`, `HomeFaqSection`, `Footer`, `AIAssistant`, `AuthModal`, `FlightBookingModal`. Supports URL query params (`?from=...&to=...&date=...&view=details`). |
| `/flights` | `FlightsPage.tsx` | Dedicated flights search & results view with `FlightHeroSection`, `ExclusiveFlightOffers`, `FlightTopDestinations`, `ExploreFlightsByAirline`, `FlightSeoFaq`, `FlightFilterSidebar`, `FlightResults`, `FlightDetails`. Syncs search params to URL via `window.history.pushState`. |
| `/flights/[route]` | `app/flights/[route]/page.tsx` | Dynamic SEO flight route page (e.g., `/flights/jfk-to-lax`); auto-triggers live flight search 14 days out on mount; clicking Book saves flight to `localStorage` (`tourhelpdesk_selected_flight`) and routes to `/?view=details`. |
| `/cheap-flights` | `FlightsPage` (`isCheapFlights={true}`) | Ad/SEO landing variant with discounted flight hero banner, disclaimer modal in footer, delayed `PromotionalPopup` (1.5s after search results load), and marketing-consent-gated Taboola + Bing UET tracking pixels. |
| `/hotels` | `HotelsPage.tsx` + `hotels/loading.tsx` | Full hotel search experience with sticky scroll header, `HotelAutocomplete`, guest/room/child-age selector, live/fallback hotel cards, `HotelDetailsModal`, `HotelBookingModal`, `TopHotels`, experience cards, recommended stays, SEO content, and FAQ JSON-LD. |
| `/bus` | `BusPage.tsx` + `BusSearchForm.tsx` | Bus & intercity coach promotional/informational page with search UI (visual; no submit handler), filterable promo code slider (`All`, `Bus`, `Train`, `HOTEL`, `Flight`, `Cab`), international bus route cards, fleet showcase, and booking steps. |
| `/car-rental` | `CarRentals.tsx` | City-based car rental cards carousel (15 global cities with starting daily rates & car counts). |
| `/offers` | `OffersPage.tsx` | Dedicated deals catalog with category tabs (`All`, `International`, `Domestic`, `Bank`), promo code copy-to-clipboard, and hotline CTA. |
| `/special-offer` | `PromoLandingPage.tsx` | Distraction-free ad landing page with flash-sale header, `Hero` search (redirects to `/?from=...`), benefits grid, and `TrustBar`. |
| `/about` | `AboutPage.tsx` | Company story and AI travel aggregation overview. |
| `/contact` | `ContactUsPage.tsx` | Support info (hotline, `care@tourhelpdesk.com`, Burnaby BC address) + message form (client-side confirmation state). |
| `/customer-service` | `CustomerService.tsx` | Support portal with toll-free, email, and live chat cards + Bookings/Cancellations FAQ accordion. |
| `/credit-card-verification` | `CreditCardVerificationPage.tsx` | Fraud-prevention verification instructions (authorization form, photo ID, masking first 12 digits, emailing `care@tourhelpdesk.com`). |
| `/login` | `Login.tsx` | Standalone login/signup/forgot-password page with Google OAuth. |
| `/reset-password` | `app/reset-password/page.tsx` | Reads `?token=...` query param and calls `authService.resetPassword`, then redirects to `/login`. |
| `/privacy` | `PrivacyPolicyPage.tsx` | Legal Privacy Policy (includes California Civil Code disclosure). |
| `/terms` | `TermsPage.tsx` | Legal & Privacy summary including "Unofficial Cheapest Price Policy", refunds, and data protection. |
| `/terms-of-use` | `TermsOfUsePage.tsx` | Binding Terms of Use & acceptable use policy. |
| `/api/currency/rates` | `app/api/currency/rates/route.ts` | Next.js GET route fetching CurrencyFreaks USD/INR/EUR/GBP/AED rates with 6h in-memory cache & fallback. |
| `/robots.txt` | `app/robots.ts` | Allows `/` (including AI bots `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`); disallows `/api/`, `/login`, `/credit-card-verification`. |
| `/sitemap.xml` | `app/sitemap.ts` | Lists 14 canonical routes with priorities and change frequencies. |

### 5.2 Key Frontend Subsystems & State Management
1. **Authentication Flow (`authService.ts`, `AuthModal.tsx`, `Login.tsx`, `GoogleAuthProvider.tsx`)**:
   - Supports email/password signup & login, forgot/reset password, and Google One-Tap / OAuth popup (`@react-oauth/google`).
   - JWT stored in both HttpOnly cookie (set by backend) and `localStorage` (`tourhelpdesk_token`).
   - Broadcasts login/logout across `Navbar` and pages using browser `CustomEvent('auth_change', { detail: user })`.
2. **Flight Search, Reprice, SSR & Booking Flow**:
   - **Search**: `Hero.tsx` / `FlightSearchForm.tsx` + `AirportAutocomplete.tsx` (instant local fuzzy filtering across 100+ built-in airports + live debounced backend `/api/flights/airports` fallback) → `flightService.searchFlights` (client-side 10m cache up to 100 queries).
   - **Filter & Sort**: `FlightFilterSidebar.tsx` derives airlines, stop counts, departure/arrival time slots, price ceiling, max duration, and layover airports directly from live search results.
   - **On-Select Verification**: Clicking Book runs `flightService.repriceFlight` (`Air_Reprice`) and `flightService.getSSR` (`Air_GetSSR`), notifies if fare changed, and opens `FlightDetails.tsx`.
   - **Submission**: `FlightDetails.tsx` and `FlightBookingModal.tsx` collect contact details, multi-passenger info (Adult/Child/Infant, passport fields auto-shown for international routes), optional SSR add-ons, and remarks, then POST to `/api/flights/booking-request` with an auto-generated UUID `idempotencyKey`.
3. **Currency & Theme System**:
   - **Multi-Currency (`lib/currency.ts`, `Navbar.tsx`)**: Supports `USD ($)`, `INR (₹)`, `EUR (€)`, `GBP (£)`, and `AED`. Base INR prices are converted via USD using live rates from `/api/currency/rates`. Selection persists in `localStorage` (`preferred_currency`) and updates components via `CustomEvent('currency_change')`.
   - **Theme (`ThemeContext.tsx`, `globals.css`)**: Class-based dark mode (`.dark` on `<html>`), persisted in `localStorage` (`theme`). `globals.css` uses Tailwind v4 `@theme` to remap `purple-*` utilities to warm gold (`#E8A11A` / `#F4B63A`), `blue-*` utilities to deep navy (`#031b4e`), and `slate-950/900/800` to obsidian dark (`#090A0F`, `#14161D`, `#1D212C`).
4. **AI Chat Widget (`AIAssistant.tsx`, `services/gemini.ts`)**:
   - Floating bottom-right widget using SSE streaming (`chatWithAgentStream`) with automatic fallback to non-streaming `chatWithAgent`.
   - Renders bold markdown, numbered steps, bullet lists, copy-message button, quick starter prompts, follow-up chips, and detects flight route phrases (`flight from X to Y`) to display an interactive "Compare Live Fares" card.
5. **Cookie Consent & Tracking (`CookieConsentContext.tsx`, `ConsentGate.tsx`)**:
   - Persists consent in `localStorage` and a 1-year cookie under `thd_cookie_consent_v1` (`essential` locked true; `functional`, `analytics`, `marketing` opt-in).
   - `ConsentGate` prevents marketing pixels (Taboola `2125726` and Microsoft Bing UET `97295839` on `/cheap-flights`) from loading without explicit `marketing` consent.
6. **SEO & AI Crawler Support**:
   - Root JSON-LD (`TravelAgency` + `Organization` + `WebSite` `SearchAction` in `layout.tsx`), `FAQPage` & `BreadcrumbList` JSON-LD (`HomeFaqSection.tsx`, `HotelsPage.tsx`), `public/llms.txt` markdown summary for LLM agents, `robots.ts`, and `sitemap.ts`.

---

## 6. Observed Gaps, Quirks & Technical Notes

1. **Missing Backend Manifest Files**: `d:\Tour\backend` currently contains `node_modules/` and `src/`, but `backend/package.json`, `backend/tsconfig.json`, and `backend/.env` do not exist in the directory.
2. **Hotel Auth Header Mismatch**: `backend/src/routes/hotelRoutes.ts` protects `/temp-booking` and `/ticket` with `authMiddleware`, but `frontend/src/services/hotelService.ts` calls both endpoints without `credentials: 'include'` or an `Authorization: Bearer` header.
3. **Hotel API Stubs & Fallbacks**: `backend/src/services/hotelService.ts` integrates with Flyshop UAT `HotelSearchbyName`, `HotelSearch`, and `HotelDetails`, but falls back to hardcoded `generateSmartHotels` / mock details on empty/failed responses, while `getCancellationPolicyService`, `createTempBookingService` (`HTB_*`), and `issueHotelTicketService` (`VOUCH_*`) return synthetic/stubbed data without calling Flyshop or MongoDB.
4. **Unmounted Flight Ticketing Routes & Catch Fallback**: `backend/src/controllers/flightController.ts` exports `tempBooking`, `issueTicket`, and `getFlightDetails`, and `flightService.ts` implements `tempBookingLiveFlight` and `issueTicketLiveFlight` (whose `catch` block returns `success: true` with a synthetic `PNR_...`/`TKT_...`), though none of these three endpoints are mounted in `flightRoutes.ts`.
5. **Unauthenticated Legacy Profile Alias**: `backend/src/app.ts` defines `GET /api/user/profile` with comment `// Protected legacy profile alias endpoint`, yet `authMiddleware` is not attached to it (unlike `GET /api/auth/profile`).
6. **Duplicate Currency Rates Route**: `frontend/src/app/api/currency/rates/route.ts` handles `/api/currency/rates` inside Next.js, shadowing `backend/src/routes/currencyRoutes.ts` on relative `/api/currency/rates` requests.
7. **Inconsistent API Base in `hotelService.ts`**: Unlike `authService.ts` and `flightService.ts` (which fall back to relative `/api` in production so Next.js rewrites handle proxying), `hotelService.ts` defaults to `process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'`.
8. **Static / UI-Only Interactive Sections**:
   - `BusPage.tsx` renders `<BusSearchForm>` without passing `onSearchSubmit`, so searching buses has no handler.
   - `ContactUsPage.tsx` updates local `status` state on submit without sending a network request or email.
   - `Footer.tsx` newsletter input/button has no submit handler.
   - `Sidebar.tsx` buttons for Cruises, Trains, Activities, Insurance, Visa, and App trigger a hotline toast rather than navigating to booking pages.
9. **Theme State Duplication on Home**: `frontend/src/app/page.tsx` manages its own `darkMode` state + `localStorage` effect instead of reading `useTheme()` from `ThemeContext.tsx` (though `Navbar` receives `darkMode` and `toggleDarkMode` props from `page.tsx` and both mutate `document.documentElement.classList`).
10. **Broad Image Remote Pattern**: `frontend/next.config.ts` includes `{ protocol: 'https', hostname: '**' }` in `images.remotePatterns`.
