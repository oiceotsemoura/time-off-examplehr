# 02 — Architecture

## Technology Stack

| Layer | Technology | Version | Justification |
|-------|-----------|---------|---------------|
| Framework | Next.js (App Router) | 16.x | SSR for initial hydration, API routes for mock HCM |
| UI Library | MUI (Material UI) | v9 | Production-ready component system, theming, accessibility |
| State Management | Zustand | v5 | Lightweight, selector-based reactivity, zero boilerplate |
| Data Fetching | TanStack React Query | v5 | Cache, background refetch, optimistic updates, retry |
| Mock API | Next.js Route Handlers | — | Co-located with frontend, easy to simulate HCM behaviors |
| Testing | Jest + Testing Library | 30.x / 16.x | Component and integration tests |
| Visual Testing | Storybook | v10 | Visual proof of all possible states |
| Styling | Emotion (via MUI) | v11 | CSS-in-JS integrated with MUI theme system |
| Date handling | dayjs | v1 | Lightweight, immutable, date formatting |
| Runtime | React | 19.x | Concurrent features, latest stable |
| Language | TypeScript | 5.x | Type safety across the entire codebase |

## Folder Structure

```
src/
├── @types/                 # Shared TypeScript interfaces
│   └── index.ts            # Balance, TimeOffRequest, HCM response types
├── app/
│   ├── api/hcm/            # Mock HCM endpoints (Route Handlers)
│   │   ├── _store.ts       # In-memory store for mock HCM
│   │   ├── balance/        # GET — real-time single balance read
│   │   ├── batch/          # GET — full corpus of balances
│   │   ├── request/        # GET/POST — list/submit requests
│   │   │   └── [id]/       # PATCH — approve/deny
│   │   └── anniversary/    # POST — trigger anniversary bonus
│   ├── layout.tsx          # Root layout with <html>, <body>
│   ├── page.tsx            # Main page with Employee/Manager toggle
│   ├── providers.tsx       # QueryClient + Theme providers
│   └── globals.css         # Minimal CSS reset
├── components/             # Reusable UI components (presentational)
│   ├── index.ts            # Barrel exports
│   ├── AppThemeProvider/   # MUI Theme provider
│   ├── BalanceCard/        # Balance card (with loading/stale states)
│   ├── RequestCard/        # Request card (all statuses)
│   ├── RequestForm/        # Request submission dialog
│   └── DenyDialog/         # Denial dialog with reason
├── features/               # Feature modules (domain logic + UI composition)
│   ├── Employee/           # EmployeeDashboard
│   └── Manager/            # ManagerDashboard
├── service/                # HTTP layer
│   ├── config.ts           # URLs, timeouts, intervals
│   └── hcm/               # HCMService class + HCMApiError
├── shared/hooks/           # React Query hooks (data-fetching logic)
│   └── useTimeOff.ts       # useBalance, useBatchBalances, useSubmitTimeOffRequest, etc.
├── store/                  # Zustand stores (client-side state)
│   └── timeoff/            # useBalanceStore, useTimeOffRequestStore
└── theme/                  # MUI theme tokens
    └── index.ts            # lightTheme (palette, typography, components)
```

## Architectural Decisions

### Why App Router (not Pages Router)?

- Route Handlers co-located with frontend
- Server Components for layout (no unnecessary JS)
- Native Streaming/Suspense
- Recommended pattern by Next.js 16

### Why Zustand + React Query (not just one)?

They are complementary:

| Responsibility | React Query | Zustand |
|---------------|-------------|---------|
| Server cache | ✅ | ❌ |
| Auto refetch | ✅ | ❌ |
| Optimistic/UI state | ❌ | ✅ |
| Per-item stale markers | ❌ | ✅ |
| In-flight request states | ❌ | ✅ |

### Why MUI v9 (not pure Tailwind)?

- Accessible components out-of-the-box (ARIA, keyboard nav)
- Theme system for visual consistency
- Lower risk of accessibility bugs
- Ideal for dashboards with Cards, Dialogs, Tables

### Why Mock API inside Next.js (not MSW in tests)?

- MSW is used for unit tests
- Route Handlers simulate realistic latency/failures in dev
- Allow testing the full flow (network → React Query → Zustand → UI)
- Easy to disable and point to real HCM in production

## Code Conventions

- **Barrel exports** in `components/index.ts` for clean imports
- **Custom hooks** in `shared/hooks/` encapsulate all data-fetching logic
- **Store separated by domain** (balance store + request store)
- **Feature folders** compose components + hooks to form feature UI
- **Components are presentational** — receive data via props, no internal fetching
