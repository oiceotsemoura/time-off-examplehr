# 07 — Testing Strategy

## Test Pyramid

```
         ┌──────────────────┐
         │    E2E (few)      │  ← Integration against running mock HCM
         ├──────────────────┤
         │   Integration     │  ← React Query + Zustand + Components
         ├──────────────────┤
         │    Component      │  ← Isolated UI (Testing Library)
         ├──────────────────┤
         │   Unit/Store      │  ← Zustand store logic
         └──────────────────┘
```

## Tools

| Tool | Version | Purpose |
|------|---------|---------|
| Jest | 30.x | Test runner + assertions |
| @testing-library/react | 16.x | Component rendering and queries |
| @testing-library/user-event | 14.x | User interaction simulation |
| @testing-library/jest-dom | 6.x | Custom matchers (toBeInTheDocument, etc.) |
| ts-jest | 29.x | TypeScript transform for Jest |
| Storybook | 10.x | Visual testing + state documentation |
| jest-environment-jsdom | 30.x | DOM environment for component tests |

## Configuration

### jest.config.ts

```typescript
{
  testEnvironment: 'jsdom',
  setupFilesAfterFramework: ['./jest.setup.ts'],
  moduleNameMapper: { '@/(.*)': '<rootDir>/src/$1' },
  transform: { '^.+\\.tsx?$': 'ts-jest' }
}
```

### jest.setup.ts

```typescript
import '@testing-library/jest-dom';
```

### test-utils.tsx

Custom wrapper with ThemeProvider for rendering MUI components in tests.

## Test Types

### 1. Unit Tests — Zustand Store

**File**: `src/__tests__/store/timeoff.test.ts`

**What it tests**:
- `setBalances` — store hydration
- `updateBalance` — partial update of a balance
- `markStale` / `markAllStale` — stale flags
- `addRequest` — add optimistic request
- `rollbackRequest` — change status to "rolled-back"
- `removeRequest` — clean up optimistic request after confirmation
- `updateRequestStatus` — approve/deny

**Does not use React** — tests Zustand directly with `act()`.

### 2. Component Tests — UI Rendering

**Files**: `src/__tests__/components/*.test.tsx`

**What it tests**:
- Correct rendering of values (BalanceCard shows available/used/pending/total)
- Visual states (loading → skeleton, stale → warning)
- Interactions (onRefresh called on click)
- Accessibility (aria-labels present)
- Variant behavior (RequestCard manager vs employee)

**Pattern**:
```typescript
const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
```

### 3. Integration Tests — API Contract

**File**: `src/__tests__/integration/hcm-api.test.ts`

**What it tests**:
- Each endpoint responds with the expected format
- Required parameter validation (400 for missing fields)
- Behavior with valid/invalid data
- Accepts that responses may vary (503 due to simulated failure)

**Requires**: Next.js server running (`yarn dev`)

### 4. Storybook Stories — Visual State Coverage

**What it proves**:
- Each component renders correctly in ALL possible states
- No state is "forgotten" (loading, error, empty, stale, optimistic, rolled-back)
- Living documentation for designers and new developers

### 5. Feature Tests — Dashboard Behavior

**Files**: `src/__tests__/features/*.test.tsx`

**What it tests**:
- EmployeeDashboard: header, balance overview cards, request history table, search/filter
- ManagerDashboard: header, team overview cards, request table with actions, search/filter

**Pattern**:
```typescript
function renderWithProviders(ui: React.ReactElement) {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>
    </QueryClientProvider>
  );
}
```

### 6. Page Tests — Sidebar Navigation

**File**: `src/__tests__/pages/HomePage.test.tsx`

**What it tests**:
- Sidebar renders with PeopleOS branding and all nav items
- Clicking "Time Off" shows employee view
- Clicking "Team" shows manager view
- User info displayed at sidebar bottom

## Coverage Matrix

### BalanceCard

| State | Unit Test | Story | Component Test |
|-------|-----------|-------|----------------|
| Default | — | ✅ | ✅ (renders values) |
| Loading | — | ✅ | ✅ (skeleton) |
| Stale | — | ✅ | ✅ (warning text) |
| Zero Available | — | ✅ | — |
| High Pending | — | ✅ | — |
| With Refresh | — | ✅ | ✅ (button present) |
| Refreshed Mid-Session | — | ✅ | — |

### RequestCard

| State | Unit Test | Story | Component Test |
|-------|-----------|-------|----------------|
| Pending | — | ✅ | ✅ |
| Approved | — | ✅ | ✅ |
| Denied (+ reason) | — | ✅ | ✅ |
| Optimistic-Pending | — | ✅ | ✅ |
| Rolled-Back | — | ✅ | ✅ |
| Cancelled | — | ✅ | — |
| Manager Pending | — | ✅ | — |
| Manager Approved | — | ✅ | — |

### EmployeeDashboard

| Feature | Feature Test | Story |
|---------|-------------|-------|
| Balance overview cards | ✅ | ✅ |
| Request history table | ✅ | ✅ |
| Search/filter | ✅ | — |
| Empty state | — | ✅ |
| Error state | — | ✅ |

### ManagerDashboard

| Feature | Feature Test | Story |
|---------|-------------|-------|
| Team overview cards | ✅ | ✅ |
| Request table + actions | ✅ | ✅ |
| Search/filter | ✅ | — |
| Empty pending | — | ✅ |

### HomePage Sidebar

| Feature | Page Test |
|---------|-----------|
| PeopleOS branding | ✅ |
| Navigation items | ✅ |
| View switching | ✅ |
| User info | ✅ |

### Zustand Store

| Operation | Unit Test |
|-----------|-----------|
| setBalances | ✅ |
| updateBalance | ✅ |
| markStale | ✅ |
| markAllStale | ✅ |
| addRequest | ✅ |
| rollbackRequest | ✅ |
| removeRequest | ✅ |
| updateRequestStatus | ✅ |

## Commands

```bash
# Run all tests
yarn test

# Watch mode (development)
yarn test:watch

# With coverage
yarn test:coverage

# Storybook (visual)
yarn storybook
```

## Philosophy

1. **Tests guard against regression, not prove correctness** — complement with Storybook
2. **Don't over-mock** — integration tests use the real API (mock HCM)
3. **Storybook is documentation** — if a state doesn't have a story, it doesn't exist
4. **Store tests are the most valuable** — all business logic lives in Zustand
