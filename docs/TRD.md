# Technical Requirement Document (TRD)

## ExampleHR — Time-Off Frontend

---

## 1. Overview

This document describes the technical design for the ExampleHR Time-Off frontend module. The system serves as the employee-facing interface for requesting time off and the manager-facing interface for reviewing/approving those requests, all while reconciling data with an external HCM (Human Capital Management) system that serves as the Source of Truth.

### Core Tension

The HCM system owns the balance data, yet the frontend must:
- Display balances that feel **instant and accurate**
- Provide **immediate feedback** on request submission
- **Gracefully recover** when the HCM contradicts the frontend's optimistic state
- Handle **background mutations** (e.g., anniversary bonuses) that change balances without frontend involvement

---

## 2. Architecture

### 2.1 Technology Stack

| Layer | Technology | Justification |
|-------|-----------|---------------|
| Framework | Next.js 16 (App Router) | Server-side rendering for initial hydration, API routes for mock HCM |
| UI Library | MUI (Material UI) v9 | Production-ready component system, theming, accessibility |
| State Management | Zustand | Lightweight, selector-based reactivity, no boilerplate |
| Data Fetching | TanStack React Query v5 | Cache management, background refetching, optimistic updates, retry logic |
| Mock API | Next.js Route Handlers | Co-located with frontend, easy to simulate HCM behaviors |
| Testing | Jest + Testing Library + Storybook | Component-level and integration tests |

### 2.2 Project Structure

```
src/
├── @types/             # Shared TypeScript interfaces
├── app/
│   ├── api/hcm/       # Mock HCM endpoints (balance, batch, request, anniversary)
│   ├── layout.tsx      # Root layout with providers
│   ├── page.tsx        # Main page with Employee/Manager toggle
│   └── providers.tsx   # QueryClient + Theme providers
├── components/         # Reusable UI components
│   ├── BalanceCard/
│   ├── RequestCard/
│   ├── RequestForm/
│   └── DenyDialog/
├── features/           # Feature modules (domain logic + UI)
│   ├── Employee/
│   └── Manager/
├── service/            # HTTP service layer
│   ├── config.ts
│   └── hcm/
├── shared/hooks/       # React Query hooks (data-fetching logic)
├── store/              # Zustand stores (client-side state)
└── theme/              # MUI theme configuration
```

---

## 3. Data Layer Design

### 3.1 Dual-Store Pattern

We use **two complementary stores**:

1. **React Query** — owns the server state cache (HCM data)
   - Handles refetching, cache invalidation, stale detection
   - Background reconciliation every 30 seconds via `refetchInterval`

2. **Zustand** — owns the optimistic/UI state
   - Immediate updates for optimistic mutations
   - Tracks stale markers for individual balances
   - Holds in-flight request states (`optimistic-pending`, `rolled-back`)

### 3.2 Cache Invalidation Strategy

```
┌─────────────────────────────────────────────────────┐
│ Initial Load: Batch endpoint (expensive, full hydration) │
├─────────────────────────────────────────────────────┤
│ During Session:                                      │
│   • Single balance reads (cheap, real-time)         │
│   • Background reconciliation every 30s             │
│   • Invalidation on user actions                    │
├─────────────────────────────────────────────────────┤
│ Stale Detection:                                     │
│   • React Query staleTime: 10 seconds               │
│   • If age > staleTime → refetch silently           │
│   • If refetch returns different data → animate     │
└─────────────────────────────────────────────────────┘
```

### 3.3 Optimistic Updates vs Pessimistic

**Decision: Optimistic with defensive rollback.**

**Reasoning:**
- Users expect instant feedback ("I submitted, I see it")
- HCM latency is 200-1200ms — unacceptable for a UI wait
- The risk of rollback is low (< 10% rejection rate)
- When rollback occurs, we show clear visual feedback (red border, "Rolled Back" chip)

**Alternatives Considered:**

| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| Optimistic | Instant UI, great UX | Must handle rollback | ✅ Chosen |
| Pessimistic | Always correct | Slow, feels broken | ❌ Rejected |
| Hybrid (spinner + deferred) | Safer | Still feels slow | ❌ Rejected |

### 3.4 Reconciliation: Background Refresh vs In-Flight Action

**Scenario:** User submits a request while a background reconciliation returns new data.

**Resolution:**
1. On mutation start: `queryClient.cancelQueries()` cancels pending refetches
2. Optimistic state is applied to Zustand immediately
3. On mutation success: real data from HCM response replaces optimistic data
4. On mutation error: rollback optimistic data, restore previous balance
5. Next refetch picks up the reconciled state from HCM

**Edge Case — Anniversary Bonus Mid-Session:**
- Background refetch detects balance increase
- Zustand store updates; UI shows new balance with brief animation
- No user action is disrupted (queries cancelled only during mutations)

---

## 4. HCM Integration

### 4.1 Endpoints

| Endpoint | Method | Purpose | Latency |
|----------|--------|---------|---------|
| `/api/hcm/balance?employeeId&locationId` | GET | Single real-time balance read | 100-800ms |
| `/api/hcm/batch` | GET | Full corpus of all balances | 500-2000ms |
| `/api/hcm/request` | POST | Submit time-off request | 200-1200ms |
| `/api/hcm/request/[id]` | PATCH | Approve/deny request | 200-800ms |
| `/api/hcm/anniversary` | POST | Trigger anniversary bonus | 100-300ms |

### 4.2 Failure Modes Simulated

| Failure | Probability | Frontend Handling |
|---------|-------------|-------------------|
| Timeout/503 | 5% | Retry (3 attempts, exponential backoff) |
| Insufficient balance (409) | 8% | Show error, rollback optimistic |
| Silent failure (success but no balance update) | 3% | Detect null balance in response → rollback |
| Invalid dimension (400) | On bad params | Show validation error |

### 4.3 Defensive Design

The frontend **never trusts a success response alone:**
- If `response.success === true` but `response.balance === null` → treat as silent failure
- After 5 seconds post-submit, trigger a single-balance re-read to verify
- If verification shows balance wasn't deducted → rollback the optimistic request
- Manager view refreshes balance at decision time (every 15s) to avoid stale approvals

---

## 5. Component Architecture

### 5.1 Component Tree

```
App
├── Providers (QueryClient, ThemeProvider)
├── AppBar (Employee/Manager toggle)
└── Container
    ├── EmployeeDashboard
    │   ├── BalanceCard[] (per location)
    │   ├── RequestCard[] (history)
    │   └── RequestForm (dialog)
    └── ManagerDashboard
        ├── Tabs (Pending | Resolved | Team Balances)
        ├── RequestCard[] (with approve/deny)
        ├── BalanceCard[] (team view)
        └── DenyDialog
```

### 5.2 State Ownership

| Component | Data Source | State Type |
|-----------|------------|------------|
| BalanceCard | Zustand (hydrated by React Query) | Derived |
| RequestCard | Zustand (optimistic) + React Query (confirmed) | Mixed |
| RequestForm | Local state (form) | Ephemeral |
| EmployeeDashboard | React Query hooks | Server |
| ManagerDashboard | React Query hooks | Server |

---

## 6. UI States Matrix

Every component handles these states (proven via Storybook):

| State | BalanceCard | RequestCard |
|-------|-------------|-------------|
| Loading | Skeleton | — |
| Empty | "No data" | "No requests" |
| Stale | Yellow border + "Syncing..." chip | — |
| Default | Normal render | Pending chip |
| Approved | — | Green chip |
| Denied | — | Red chip + reason |
| Optimistic-Pending | — | Blue chip + opacity |
| Rolled-Back | — | Red border + undo icon |
| Balance Refreshed Mid-Session | Updated values | — |
| HCM Rejected | — | Rolled back |
| HCM Silently Wrong | Detected + rollback | Rolled back |

---

## 7. Test Strategy

### 7.1 Test Pyramid

```
         ┌──────────────┐
         │   E2E (few)   │  ← Integration against running mock HCM
         ├──────────────┤
         │  Integration  │  ← React Query + Zustand + Components
         ├──────────────┤
         │  Component    │  ← Isolated UI components (Testing Library)
         ├──────────────┤
         │  Unit/Store   │  ← Zustand store logic
         └──────────────┘
```

### 7.2 What Guards What

| Test Type | Guards Against |
|-----------|---------------|
| Store unit tests | State logic regressions (balance math, rollback) |
| Component tests | UI rendering regressions, accessibility |
| Storybook stories | Visual state coverage — proves every edge case is handled |
| Integration tests | API contract changes, data flow regressions |

### 7.3 Storybook as Proof of Completeness

Storybook stories cover:
- `BalanceCard`: Default, Loading, Stale, Zero available, High pending, With refresh, Refreshed mid-session
- `RequestCard`: Pending, Approved, Denied, Optimistic-pending, Rolled-back, Cancelled, Manager view variants
- `RequestForm`: Default, Submitting, Error, Empty balances
- `DenyDialog`: Default, Processing

---

## 8. Running the Project

```bash
# Install dependencies
yarn install

# Development server
yarn dev

# Run Storybook
yarn storybook

# Run tests
yarn test

# Build
yarn build
```

---

## 9. Future Considerations

- **WebSocket/SSE for real-time balance updates** — replace polling with push
- **Service Worker for offline support** — cache last-known balances
- **Optimistic queue** — batch multiple in-flight requests
- **Analytics** — track rollback frequency to tune HCM reliability expectations
- **i18n** — multi-language support using next-intl

---

## 10. Conclusion

This architecture prioritizes **user trust** above all else:
- The UI is always responsive (optimistic updates)
- The UI never lies for long (30s reconciliation + post-submit verification)
- When the UI is wrong, it tells the user clearly (rolled-back state)
- Managers always see fresh data at decision time (15s refresh)

The mock HCM layer faithfully simulates real-world failure modes, ensuring the test suite exercises the full matrix of edge cases that a production deployment would encounter.
