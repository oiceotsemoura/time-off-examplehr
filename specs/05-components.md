# 05 — UI Components

## Principles

- Components are **presentational** — receive data via props, no internal fetching
- Each component has a **Storybook story** with all possible states
- Accessibility via MUI (ARIA labels, keyboard navigation)
- Subtle animations for state transitions
- Dashboard features use inline layout patterns (table rows, summary cards) instead of standalone card components

## Component Catalog

---

### BalanceSummaryCard (inline in EmployeeDashboard)

**Location**: `src/features/Employee/EmployeeDashboard.tsx` (local component)

**Purpose**: Display a single aggregated balance metric with a progress bar.

**Props**:
```typescript
interface BalanceSummaryCardProps {
  label: string;        // e.g. "Total Allocated", "Available"
  value: number;        // number of days
  subtitle: string;     // e.g. "Company policy — fiscal year 2026"
  color: string;        // main color for the number
  progress: number;     // 0-100 progress bar value
  progressColor: string; // color for the progress bar
}
```

**Visual**: White card with border, uppercase label, large number with "days · Xh", subtitle, and thin linear progress bar.

---

### BalanceCard

**Location**: `src/components/BalanceCard/`

**Purpose**: Display time-off balance for a specific location (used in Storybook and standalone contexts).

**Props**:
```typescript
interface BalanceCardProps {
  balance: Balance;
  isLoading?: boolean;
  onRefresh?: () => void;
}
```

**Visual states**:

| State | Visual Indicator |
|-------|-----------------|
| Loading | Skeleton (3 rectangular blocks) |
| Default | Card with values: Available, Used, Pending, Total |
| Stale | Yellow border (`warning.main`) + WarningAmber icon + "Syncing..." chip |
| Zero Available | `available: 0` rendered normally (no special treatment) |
| High Pending | `pending` high rendered in warning color |
| With Refresh | Refresh button (IconButton) in top right corner |
| Refreshed Mid-Session | Updated values (triggered by reconciliation) |

**Storybook Stories**: Default, Loading, StaleBalance, ZeroAvailable, HighPending, WithRefreshButton, BalanceRefreshedMidSession

---

### RequestCard

**Location**: `src/components/RequestCard/`

**Purpose**: Display a time-off request with its current status. Used in Storybook for state documentation. Dashboards render requests inline as table rows instead of using this component.

**Props**:
```typescript
interface RequestCardProps {
  request: TimeOffRequest;
  variant?: 'employee' | 'manager';
  onApprove?: (requestId: string) => void;
  onDeny?: (requestId: string) => void;
}
```

**Visual states**:

| Status | Chip | Extra Styling |
|--------|------|--------------|
| `pending` | Warning / "Pending" | — |
| `approved` | Success / "Approved" | — |
| `denied` | Error / "Denied" | + rejection reason in caption |
| `cancelled` | Default / "Cancelled" | — |
| `optimistic-pending` | Info / "Submitting..." | opacity: 0.7 + "Processing..." message |
| `rolled-back` | Error / "Failed - Rolled Back" | red border + Undo icon + message |

**Variant `manager`**:
- Shows `employeeName` above the title
- If status === `pending`: Approve (CheckCircle) and Deny (Cancel) buttons

**Storybook Stories**: Pending, Approved, Denied, OptimisticPending, RolledBack, Cancelled, ManagerViewPending, ManagerViewApproved

---

### RequestForm

**Location**: `src/components/RequestForm/`

**Purpose**: Dialog for submitting a new time-off request.

**Props**:
```typescript
interface RequestFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: RequestFormData) => void;
  balances: Balance[];
  isSubmitting?: boolean;
  error?: string;
}

interface RequestFormData {
  locationId: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
}
```

**Form fields**:
1. **Location** — Select dropdown with available locations (from `balances` array)
2. **Start Date** — Date picker
3. **End Date** — Date picker
4. **Days** — Automatically calculated (or manual input)
5. **Reason** — TextField multiline

**Validation**:
- All fields required (except reason)
- `days` cannot exceed `balance.available` for selected location
- `endDate` >= `startDate`

**Visual states**:

| State | Indicator |
|-------|-----------|
| Default | Empty form, "Submit" button enabled |
| Submitting | Button with CircularProgress, inputs disabled |
| With Error | Error alert above the form |
| Empty Balances | "No locations available" message |

**Storybook Stories**: Default, Submitting, WithError, EmptyBalances

---

### DenyDialog

**Location**: `src/components/DenyDialog/`

**Purpose**: Dialog for manager to enter denial reason.

**Props**:
```typescript
interface DenyDialogProps {
  open: boolean;
  request: TimeOffRequest | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isProcessing?: boolean;
}
```

**Fields**:
- **Reason** — Required TextField (why is this being denied?)

**Visual states**:

| State | Indicator |
|-------|-----------|
| Default | Dialog with request info + reason field |
| Processing | Button with loading, inputs disabled |

**Storybook Stories**: Default, Processing

---

### AppThemeProvider

**Location**: `src/components/AppThemeProvider/`

**Purpose**: MUI ThemeProvider wrapper with custom theme.

No stories (it's a provider, not visible UI).

---

## Barrel Export

```typescript
// src/components/index.ts
export { BalanceCard } from './BalanceCard';
export { RequestCard } from './RequestCard';
export { RequestForm } from './RequestForm';
export { DenyDialog } from './DenyDialog';
export { AppThemeProvider } from './AppThemeProvider';
```
