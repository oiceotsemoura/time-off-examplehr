# 06 — Features

## Overview

Features are modules that compose components + hooks to form a complete screen. Unlike components (presentational), features contain business logic, data-fetching hook calls, and local state management.

---

## EmployeeDashboard

**Location**: `src/features/Employee/EmployeeDashboard.tsx`

**Props**:
```typescript
interface EmployeeDashboardProps {
  employeeId: string;
  employeeName: string;
}
```

### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│ 2026 · Employee Portal                    [+ Request Time Off]  │
│ Time Off                                                         │
├─────────────────────────────────────────────────────────────────┤
│ BALANCE OVERVIEW                                                 │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────┐│
│ │TOTAL ALLOCATED│ │  AVAILABLE   │ │     USED     │ │ PENDING  ││
│ │     25       │ │     12       │ │     10       │ │    3     ││
│ │ days · 200h  │ │ days · 96h   │ │ days · 80h   │ │days·24h  ││
│ │ ━━━━━━━━━━━  │ │ ━━━━━━━      │ │ ━━━━━        │ │ ━━       ││
│ └──────────────┘ └──────────────┘ └──────────────┘ └──────────┘│
├─────────────────────────────────────────────────────────────────┤
│ MY REQUESTS                                                      │
│ Request History                        [🔍 Search] [All statuses]│
│ ┌───────────────────────────────────────────────────────────────┐│
│ │ TYPE & DATE │ DURATION │ LOCATION │ NOTE │ SUBMITTED │ STATUS ││
│ ├─────────────┼──────────┼──────────┼──────┼───────────┼────────┤│
│ │ Vacation    │ 7 days   │📍Lisbon  │ ...  │ May 3     │Approved││
│ │ Jun 12–20   │          │          │      │           │        ││
│ ├─────────────┼──────────┼──────────┼──────┼───────────┼────────┤│
│ │ Personal Day│ 1 day    │📍OOO     │ ...  │ May 18    │Pending ││
│ └───────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### Balance Summary Cards

Each card shows:
- Label (e.g. "Total Allocated", "Available", "Used", "Pending Approval")
- Large number + "days · Xh" suffix
- Descriptive subtitle
- Proportional progress bar

Colors:
- Total: `#1a1a1a` (dark)
- Available: `#16a34a` (green)
- Used: `#1a1a1a` (dark)
- Pending: `#d97706` (amber)

### Request History Table

- **Search**: TextField with search icon, filters by location/reason
- **Status filter**: Select dropdown (All statuses / Pending / Approved / Denied / Cancelled)
- **Columns**: Type & Date, Duration, Location (with pin icon), Note, Submitted, Status badge
- **Status badges**: Colored pill (green=Approved, amber=Pending, red=Denied)
- **Hover state**: Row highlights on hover

### Data Flow

1. **Mount**: `useBatchBalances()` + `useEmployeeRequests(employeeId)`
2. **Zustand**: Filters `balances` and `requests` by `employeeId`
3. **Aggregation**: Sums total/available/used/pending across all locations for summary cards
4. **Submit**: Opens `RequestForm` → calls `useSubmitTimeOffRequest().mutate()`
5. **Feedback**: Snackbar success/error

### States

| State | UI |
|-------|-----|
| Loading | Centered CircularProgress |
| Error (balances) | Alert "Failed to load. Showing cached data." |
| Empty (no balances) | Button disabled |
| Default | 4 balance cards + request table |
| Filtered | Table filtered by search/status |

**Storybook Stories**: Default, EmptyState, WithBalanceError

---

## ManagerDashboard

**Location**: `src/features/Manager/ManagerDashboard.tsx`

**Props**:
```typescript
interface ManagerDashboardProps {
  managerId: string;
  managerName: string;
}
```

### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│ 2026 · Manager Portal                                            │
│ Team Time Off                                                    │
├─────────────────────────────────────────────────────────────────┤
│ TEAM OVERVIEW                                                    │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────┐│
│ │TEAM MEMBERS  │ │PENDING APPROV│ │  APPROVED    │ │TOTAL DAYS││
│ │      5       │ │      3       │ │      8       │ │    24    ││
│ │ Active empl. │ │Awaiting rev. │ │ Requests appr│ │Days total││
│ └──────────────┘ └──────────────┘ └──────────────┘ └──────────┘│
├─────────────────────────────────────────────────────────────────┤
│ REQUESTS                                                         │
│ Team Requests                          [🔍 Search] [Pending ▾]  │
│ ┌───────────────────────────────────────────────────────────────┐│
│ │ EMPLOYEE │TYPE&DATE│DURATION│LOCATION│NOTE │STATUS │ACTIONS   ││
│ ├──────────┼─────────┼────────┼────────┼─────┼───────┼──────────┤│
│ │ Alice J. │Vacation │ 4 days │📍NYC   │ ... │Pending│ [✓] [✗] ││
│ │          │Jun 12–15│        │        │     │       │          ││
│ ├──────────┼─────────┼────────┼────────┼─────┼───────┼──────────┤│
│ │ Bob S.   │Personal │ 2 days │📍SF    │ ... │Pending│ [✓] [✗] ││
│ └───────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### Team Summary Cards

4 summary cards in a grid:
- **Team Members**: Count of unique employees (dark)
- **Pending Approval**: Count of pending requests (amber `#d97706`) with progress bar
- **Approved**: Count of approved requests (green `#16a34a`) with progress bar
- **Total Days Off**: Sum of days from approved requests (dark) with progress bar

### Request Table

- **Search**: TextField filtering by employee name, location, reason
- **Filter**: Select (Pending / All requests / Approved / Denied)
- **Columns**: Employee, Type & Date, Duration, Location, Note, Status, Actions
- **Actions column**: Approve (✓ green) and Deny (✗ red) IconButtons for pending requests
- **Deny flow**: Opens `DenyDialog` for reason input

### Data Flow

1. **Mount**: `useManagerRequests(managerId)` + `useBatchBalances()`
2. **Summary**: Computed from requests + balances
3. **Approve**: `useReviewRequest().mutate({ action: 'approve' })`
4. **Deny**: Opens `DenyDialog` → confirms → `useReviewRequest().mutate({ action: 'deny' })`
5. **Feedback**: Snackbar success/error

### States

| State | UI |
|-------|-----|
| Loading | Centered CircularProgress |
| Empty (no pending) | "No requests found." in table body |
| Default | 4 summary cards + request table with actions |
| Filtered | Table filtered by search/status dropdown |

**Storybook Stories**: Default, EmptyPending

---

## Main Page

**Location**: `src/app/page.tsx`

### Layout

```
┌────────────────────────────────────────────────────────────────────────┐
│ ┌──────────┐ ┌─────────────────────────────────────────────────────┐   │
│ │ SIDEBAR  │ │                  MAIN CONTENT                       │   │
│ │          │ │                                                     │   │
│ │ [Logo]   │ │  (EmployeeDashboard or ManagerDashboard)           │   │
│ │ PeopleOS │ │                                                     │   │
│ │          │ │                                                     │   │
│ │ Dashboard│ │                                                     │   │
│ │*Time Off*│ │                                                     │   │
│ │ Timesht. │ │                                                     │   │
│ │ Schedule │ │                                                     │   │
│ │ Team     │ │                                                     │   │
│ │ Documents│ │                                                     │   │
│ │          │ │                                                     │   │
│ │──────────│ │                                                     │   │
│ │ [Avatar] │ │                                                     │   │
│ │ Sofia R. │ │                                                     │   │
│ │ Prod Dsgn│ │                                                     │   │
│ └──────────┘ └─────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
```

### Sidebar Navigation

| Item | Icon | Action |
|------|------|--------|
| Dashboard | DashboardOutlined | — (placeholder) |
| Time Off | BeachAccessOutlined | Switch to employee view |
| Timesheets | AccessTimeOutlined | — (placeholder) |
| Schedule | CalendarTodayOutlined | — (placeholder) |
| Team | GroupOutlined | Switch to manager view |
| Documents | FolderOutlined | — (placeholder) |

### Sidebar Design

- Width: 210px, white background, right border `#ebebeb`
- Logo: Black square with "P" + "PeopleOS" text
- Nav items: Rounded list items with icons, active item has `#f0f0ee` background
- User card at bottom: Avatar + name + role, separated by top border
- Sticky sidebar (full viewport height)

### Behavior

- Clicking "Time Off" shows `EmployeeDashboard`
- Clicking "Team" shows `ManagerDashboard`
- Active nav item is visually highlighted
- Uses demo users (emp_001 Sofia Reyes / mgr_001 Sarah Williams)

### Providers

```
Providers (page.tsx wrapper via layout.tsx)
├── QueryClientProvider (React Query)
└── AppThemeProvider (MUI Theme)
```
