# ExampleHR — Time-Off Frontend

Create a complete frontend project called **ExampleHR — Time-Off Frontend** following ALL specifications below. The project must be functional, fully tested, and have Storybook configured.

---

## 1. INITIALIZATION

```bash
yarn create next-app time-off-frontend-examplehr --typescript --app --eslint
cd time-off-frontend-examplehr
```

### Production Dependencies

```bash
yarn add @mui/material@^9 @mui/icons-material@^9 @emotion/react @emotion/styled \
  @tanstack/react-query@^5 zustand@^5 dayjs msw
```

### Dev Dependencies

```bash
yarn add -D jest@^30 jest-environment-jsdom@^30 ts-jest@^29 \
  @testing-library/react@^16 @testing-library/jest-dom@^6 @testing-library/user-event@^14 \
  @types/jest@^30 \
  storybook@^10 @storybook/react@^10 @storybook/nextjs@^10 \
  @storybook/addon-essentials @storybook/addon-interactions @storybook/test @storybook/blocks
```

---

## 2. FOLDER STRUCTURE

Create the following structure:

```
src/
├── @types/index.ts
├── app/
│   ├── api/hcm/_store.ts
│   ├── api/hcm/balance/route.ts
│   ├── api/hcm/batch/route.ts
│   ├── api/hcm/request/route.ts
│   ├── api/hcm/request/[id]/route.ts
│   ├── api/hcm/anniversary/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx
│   └── providers.tsx
├── components/
│   ├── index.ts
│   ├── AppThemeProvider/index.tsx
│   ├── BalanceCard/index.tsx
│   ├── BalanceCard/BalanceCard.stories.tsx
│   ├── RequestCard/index.tsx
│   ├── RequestCard/RequestCard.stories.tsx
│   ├── RequestForm/index.tsx
│   ├── RequestForm/RequestForm.stories.tsx
│   ├── DenyDialog/index.tsx
│   └── DenyDialog/DenyDialog.stories.tsx
├── features/
│   ├── Employee/EmployeeDashboard.tsx
│   └── Manager/ManagerDashboard.tsx
├── service/
│   ├── config.ts
│   └── hcm/index.ts
├── shared/hooks/useTimeOff.ts
├── store/timeoff/index.ts
├── theme/index.ts
└── __tests__/
    ├── test-utils.tsx
    ├── components/BalanceCard.test.tsx
    ├── components/RequestCard.test.tsx
    ├── integration/hcm-api.test.ts
    └── store/timeoff.test.ts
```

---

## 3. TYPES — `src/@types/index.ts`

Define these interfaces:

```typescript
interface Employee { id, name, email, locationId, locationName, managerId, workAnniversaryDate }
interface Balance { employeeId, locationId, locationName, available, used, pending, total, lastSyncedAt, isStale }
interface TimeOffRequest { id, employeeId, employeeName, locationId, locationName, startDate, endDate, days, reason, status, createdAt, updatedAt, reviewedBy?, reviewedAt?, rejectionReason? }
type TimeOffRequestStatus = 'pending' | 'approved' | 'denied' | 'cancelled' | 'optimistic-pending' | 'rolled-back'
interface HCMBalanceResponse { employeeId, locationId, available, used, total, updatedAt }
interface HCMBatchResponse { balances: HCMBalanceResponse[], timestamp }
interface HCMError { code, message, details? }
interface HCMWriteResponse { success, requestId?, error?: HCMError, balance?: HCMBalanceResponse }
```

---

## 4. MOCK HCM API

### `_store.ts` — In-Memory Store

- Store balances and requests in memory (singletons)
- Seed data: 5 balances (3 employees, multiple locations), 3 initial requests
- Helper functions: `simulateLatency(min, max)`, `shouldSimulateFailure(rate)`
- Methods: `getBalance`, `getAllBalances`, `deductBalance`, `addBalance`
- Methods: `addRequest`, `getById`, `getByEmployee`, `getByManager`, `updateStatus`

### Endpoints (per spec 04-hcm-api.md)

Each endpoint MUST:
1. Validate parameters (400 if missing)
2. Simulate latency in the specified range
3. Simulate failures with defined probabilities
4. Execute correct business logic
5. Return response in the specified format

---

## 5. SERVICE LAYER

### `config.ts`

```typescript
const hcmConfig = {
  endpoints: { balance, batch, request, anniversary },
  reconciliationInterval: 30_000,
  balanceStaleTime: 10_000,
  maxRetries: 3,
  retryDelay: 1000,
};
```

### `hcm/index.ts` — HCMService Class

- Generic `fetch<T>(url, options)` method with error handling
- Methods: `getBalance`, `getBatchBalances`, `submitRequest`, `getEmployeeRequests`, `getManagerRequests`, `reviewRequest`, `triggerAnniversaryBonus`
- `HCMApiError` class with `statusCode`, `code`, `message`

---

## 6. ZUSTAND STORES — `store/timeoff/index.ts`

### useBalanceStore

```
State: balances[], isLoading, lastFetchedAt, error
Actions: setBalances, updateBalance, markStale, markAllStale, setLoading, setError
```

### useTimeOffRequestStore

```
State: requests[], isLoading, error
Actions: setRequests, addRequest, updateRequestStatus, rollbackRequest, removeRequest, setLoading, setError
```

---

## 7. REACT QUERY HOOKS — `shared/hooks/useTimeOff.ts`

### useBalance(employeeId, locationId)
- Fetch single balance, sync to Zustand
- staleTime: 10s, retry: 3

### useBatchBalances(enabled?)
- Fetch all balances, hydrate Zustand
- refetchInterval: 30s (reconciliation)

### useEmployeeRequests(employeeId)
- Fetch and sync requests to Zustand

### useManagerRequests(managerId)
- refetchInterval: 15s (fresh data for decision-making)

### useSubmitTimeOffRequest()
- **Full optimistic update**:
  - onMutate: cancelQueries, add optimistic request, deduct balance
  - onSuccess: if success+balance → confirm; if !balance → rollback (silent failure)
  - onError: rollback everything

### useReviewRequest()
- Simple mutation, invalidates queries on success

---

## 8. UI COMPONENTS

Create each component per spec `05-components.md`:

### BalanceCard
- Props: `balance`, `isLoading?`, `onRefresh?`
- States: Loading (skeleton), Default (4 values), Stale (yellow border + icon)
- Accessibility: aria-label on refresh button

### RequestCard
- Props: `request`, `variant?`, `onApprove?`, `onDeny?`
- STATUS_CONFIG map with color and label for each status
- Special styling: `optimistic-pending` (opacity 0.7), `rolled-back` (red border + Undo icon)
- Manager variant: shows employeeName + approve/deny buttons

### RequestForm
- MUI Dialog with form fields: location (select), dates, days, reason
- Validation: required fields, days <= available
- States: Default, Submitting (loading), Error (alert), Empty (no locations)

### DenyDialog
- MUI Dialog with required reason field
- Shows info about the request being denied
- States: Default, Processing

---

## 9. FEATURES

### EmployeeDashboard
- Uses: useBatchBalances, useEmployeeRequests, useSubmitTimeOffRequest
- Layout: Header with "Request Time Off" button + Grid of BalanceCards + List of RequestCards
- Snackbar for success/error feedback
- Loading state: CircularProgress

### ManagerDashboard
- Uses: useManagerRequests (15s refresh), useBatchBalances, useReviewRequest
- Layout: Tabs (Pending | Resolved | Team Balances)
- Pending tab: RequestCards with variant="manager"
- DenyDialog to input denial reason
- Snackbar for feedback

### page.tsx
- AppBar with Employee/Manager toggle
- Hardcoded demo users: emp_001 "Alice Johnson", mgr_001 "Sarah Williams"

---

## 10. THEME — `theme/index.ts`

- Design tokens: colors, spacing, border-radius
- lightTheme: MUI createTheme with palette, typography (Inter font), component overrides
- darkTheme: defined but not active by default
- Overrides: Button (no uppercase, bold), Card (rounded, subtle shadow), Chip (squared)

---

## 11. TESTS

### Store tests (`__tests__/store/timeoff.test.ts`)
- Test each Zustand store action in isolation
- Use `act()` for mutations

### Component tests
- `BalanceCard.test.tsx`: renders values, loading skeleton, stale warning, refresh button
- `RequestCard.test.tsx`: renders each status, shows rejection reason, manager buttons

### Integration tests (`__tests__/integration/hcm-api.test.ts`)
- Test each mock HCM endpoint
- Accept that simulated failures may occur (503, etc.)

---

## 12. STORYBOOK

Each component MUST have stories covering ALL states from the spec:

- **BalanceCard**: Default, Loading, StaleBalance, ZeroAvailable, HighPending, WithRefreshButton, BalanceRefreshedMidSession
- **RequestCard**: Pending, Approved, Denied, OptimisticPending, RolledBack, Cancelled, ManagerViewPending, ManagerViewApproved
- **RequestForm**: Default, Submitting, WithError, EmptyBalances
- **DenyDialog**: Default, Processing

---

## 13. CONFIGURATION

### next.config.ts
- Default Next.js 16 configuration

### jest.config.ts
- Environment: jsdom
- Module mapper: `@/` → `src/`
- Transform: ts-jest
- Setup: jest.setup.ts (import jest-dom)

### tsconfig.json
- Path alias: `@/*` → `src/*`
- Strict mode

### eslint.config.mjs
- Extends next/core-web-vitals + next/typescript

---

## 14. ACCEPTANCE CRITERIA

The project is complete when:

- [ ] `yarn dev` starts without errors
- [ ] Employee/Manager toggle works
- [ ] BalanceCards display data from mock HCM
- [ ] Request submission works with optimistic update
- [ ] Rolled-back state appears when HCM rejects (can use anniversary endpoint to test)
- [ ] Manager can approve/deny
- [ ] `yarn test` passes (all tests)
- [ ] `yarn storybook` shows all components with all states
- [ ] `yarn build` compiles without errors
- [ ] Background reconciliation works (30s polling)
- [ ] Manager view refreshes every 15s
