# 03 — Data Layer

## Dual-Store Pattern

The data layer uses two complementary systems:

### React Query — Server State Cache

- **Responsibility**: synchronize with HCM (source of truth)
- **Manages**: cache, automatic refetch, retry, stale detection
- **Global configuration**:
  - `refetchOnWindowFocus: true`
  - `retry: 3`
  - `retryDelay: exponential backoff (1s, 2s, 4s... max 10s)`

### Zustand — Optimistic/UI State

- **Responsibility**: immediate local state for instant UI
- **Manages**: optimistic mutations, stale markers, in-flight states
- **Stores**:
  - `useBalanceStore` — balances (with `isStale` flag per item)
  - `useTimeOffRequestStore` — requests (with `optimistic-pending`, `rolled-back` statuses)

## Cache Configuration

```typescript
const hcmConfig = {
  reconciliationInterval: 30_000,  // Background refetch every 30s
  balanceStaleTime: 10_000,        // Data considered stale after 10s
  maxRetries: 3,                   // Attempts before failing
  retryDelay: 1000,                // Base for exponential backoff
};
```

## Data Flow

### Initial Load (Hydration)

```
App mounts → useBatchBalances() → GET /api/hcm/batch
                                        ↓
                              React Query caches
                                        ↓
                              Zustand store hydrated
                                        ↓
                              BalanceCards render
```

### Background Reconciliation

```
Every 30s → React Query refetch (batch) → Compare with Zustand
                                                    ↓
                                    If different → Update store + animate UI
                                    If same → Noop
```

### Manager View

```
Every 15s → React Query refetch (manager requests)
             → Data always fresh at decision time
```

## Optimistic Updates — Full Flow

### Request Submission (Employee)

```
1. User clicks "Submit"
2. onMutate:
   a. cancelQueries() — cancel in-flight refetches
   b. Create request with "optimistic-pending" status in Zustand
   c. Deduct balance optimistically in Zustand
   d. Save previousBalance for potential rollback
3. Mutation executes: POST /api/hcm/request
4. onSuccess:
   a. If response.success && response.balance:
      - Remove optimistic request, invalidate queries
      - Update balance with real HCM data
   b. If response.success && !response.balance (silent failure):
      - Rollback request (status → "rolled-back")
      - Restore previous balance
5. onError:
   - Rollback request (status → "rolled-back")
   - Restore previous balance
```

### Approve/Deny (Manager)

```
1. Manager clicks Approve/Deny
2. Mutation: PATCH /api/hcm/request/[id]
3. onSuccess: Invalidate queries (manager requests + batch balances)
4. onError: Show error snackbar
```

## Reconciliation vs In-Flight Mutation

**Scenario**: User submits a request while a reconciliation returns new data.

**Resolution**:
1. `cancelQueries()` in `onMutate` cancels the pending refetch
2. Optimistic state applied immediately
3. Next refetch (30s later) picks up the reconciled state from HCM
4. No user action is disrupted

## Edge Cases Handled

### Anniversary Bonus Mid-Session

```
Background refetch detects balance increase
→ Zustand updates
→ UI animates new value
→ No user action is disrupted (cancelQueries only during mutations)
```

### Silent Failure

```
POST /request returns { success: true, balance: null }
→ Frontend detects balance === null
→ Treats as silent failure
→ Rollback optimistic request
→ Restore previous balance
```

### HCM Timeout

```
Fetch fails with 503
→ React Query automatic retry (3x with exponential backoff)
→ If all fail → show error, keep cached data
```

## Query Keys

```typescript
const queryKeys = {
  balance: (employeeId, locationId) => ['balance', employeeId, locationId],
  batchBalances: ['batch-balances'],
  employeeRequests: (employeeId) => ['requests', 'employee', employeeId],
  managerRequests: (managerId) => ['requests', 'manager', managerId],
};
```

## Zustand Store — Interface

### useBalanceStore

```typescript
interface BalanceState {
  balances: Balance[];
  isLoading: boolean;
  lastFetchedAt: string | null;
  error: string | null;

  setBalances: (balances: Balance[]) => void;
  updateBalance: (employeeId, locationId, update: Partial<Balance>) => void;
  markStale: (employeeId, locationId) => void;
  markAllStale: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}
```

### useTimeOffRequestStore

```typescript
interface TimeOffRequestState {
  requests: TimeOffRequest[];
  isLoading: boolean;
  error: string | null;

  setRequests: (requests: TimeOffRequest[]) => void;
  addRequest: (request: TimeOffRequest) => void;
  updateRequestStatus: (requestId, status, reviewedBy?, rejectionReason?) => void;
  rollbackRequest: (requestId: string) => void;
  removeRequest: (requestId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}
```
