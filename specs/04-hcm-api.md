# 04 — HCM API (Mock)

## Overview

The mock HCM simulates an external system (Workday/SAP) using Next.js Route Handlers with:
- **In-memory store** (`_store.ts`) — data persists during the server session
- **Simulated latency** — each endpoint has a realistic delay range
- **Failure simulation** — configurable probabilities per error type
- **Seed data** — initial data for immediate demo

## Endpoints

### GET `/api/hcm/balance`

**Purpose**: Real-time single balance read (cheap, fast)

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `employeeId` | query string | yes | Employee ID |
| `locationId` | query string | yes | Location ID |

**Response (200)**:
```json
{
  "employeeId": "emp_001",
  "locationId": "loc_nyc",
  "available": 15,
  "used": 5,
  "total": 20,
  "updatedAt": "2026-06-05T10:00:00.000Z"
}
```

**Errors**:
- `400` — missing parameters (`INVALID_PARAMS`)
- `404` — employee/location combination not found (`NOT_FOUND`)
- `503` — simulated timeout (`HCM_TIMEOUT`, 5% chance)

**Latency**: 100–800ms

---

### GET `/api/hcm/batch`

**Purpose**: Full corpus of all balances (expensive, for hydration/reconciliation)

**Response (200)**:
```json
{
  "balances": [
    {
      "employeeId": "emp_001",
      "locationId": "loc_nyc",
      "available": 15,
      "used": 5,
      "total": 20,
      "updatedAt": "2026-06-05T10:00:00.000Z"
    }
  ],
  "timestamp": "2026-06-05T10:00:00.000Z"
}
```

**Errors**:
- `503` — HCM unavailable (`HCM_UNAVAILABLE`, 3% chance)

**Latency**: 500–2000ms

---

### POST `/api/hcm/request`

**Purpose**: Submit a time-off request

**Body**:
```json
{
  "employeeId": "emp_001",
  "employeeName": "Alice Johnson",
  "locationId": "loc_nyc",
  "startDate": "2026-06-10",
  "endDate": "2026-06-11",
  "days": 2,
  "reason": "Family event"
}
```

**Response (200) — Success**:
```json
{
  "success": true,
  "requestId": "req_1717587600000_abc123",
  "balance": {
    "available": 13,
    "used": 5,
    "total": 20,
    "updatedAt": "2026-06-05T10:00:00.000Z"
  }
}
```

**Response (200) — Silent Failure** (3% chance):
```json
{
  "success": true,
  "requestId": "req_xxx",
  "balance": null
}
```

**Errors**:
- `400` — missing required fields (`INVALID_PARAMS`)
- `400` — invalid combination (`INVALID_DIMENSION`)
- `409` — insufficient balance (`INSUFFICIENT_BALANCE`, 8% simulated chance + real validation)

**Latency**: 200–1200ms

---

### GET `/api/hcm/request`

**Purpose**: List requests by employee or manager

| Parameter | Type | Description |
|-----------|------|-------------|
| `employeeId` | query string | Filter by employee |
| `managerId` | query string | Filter team requests (for managers) |

**Response (200)**:
```json
{
  "requests": [
    {
      "id": "req_001",
      "employeeId": "emp_001",
      "employeeName": "Alice Johnson",
      "locationId": "loc_nyc",
      "locationName": "New York",
      "startDate": "2026-06-10",
      "endDate": "2026-06-11",
      "days": 2,
      "reason": "Family event",
      "status": "pending",
      "createdAt": "2026-06-01T10:00:00.000Z",
      "updatedAt": "2026-06-01T10:00:00.000Z"
    }
  ]
}
```

---

### PATCH `/api/hcm/request/[id]`

**Purpose**: Approve or deny a request (manager action)

**Body**:
```json
{
  "action": "approve" | "deny",
  "reviewedBy": "Sarah Williams",
  "rejectionReason": "Team coverage insufficient"  // only for deny
}
```

**Response (200)**:
```json
{
  "success": true,
  "request": { /* Updated TimeOffRequest */ }
}
```

**Business logic**:
- `approve` → status changes to "approved"
- `deny` → status changes to "denied", days returned to employee balance

**Errors**:
- `400` — invalid action (`INVALID_ACTION`)
- `404` — request not found (`NOT_FOUND`)
- `409` — request already resolved (`INVALID_STATE`)
- `500` — simulated error (`HCM_ERROR`, 5% chance)

**Latency**: 200–800ms

---

### POST `/api/hcm/anniversary`

**Purpose**: Simulate work anniversary bonus (HCM pushing balance updates)

**Body**:
```json
{
  "employeeId": "emp_001",
  "bonusDays": 2  // optional, default: 2
}
```

**Response (200)**:
```json
{
  "success": true,
  "employeeId": "emp_001",
  "bonusDays": 2,
  "affectedLocations": 2,
  "message": "Added 2 bonus days to 2 location(s)"
}
```

**Logic**: Adds `bonusDays` to `available` and `total` for ALL locations of the employee.

**Latency**: 100–300ms

---

## Failure Simulation

| Failure Type | Probability | Behavior |
|--------------|-------------|----------|
| Timeout/503 | 5% (balance), 3% (batch) | Returns 503 |
| Insufficient balance | 8% (request) | Returns 409 before real validation |
| Silent failure | 3% (request) | Returns `success: true` but `balance: null` |
| HCM Error | 5% (PATCH request) | Returns 500 |

### Simulation Functions

```typescript
// Random latency between min and max ms
function simulateLatency(min: number, max: number): Promise<void>

// Returns true with probability `rate` (0-1)
function shouldSimulateFailure(rate: number): boolean
```

## Seed Data

### Employees/Balances

| Employee | Location | Available | Used | Pending | Total |
|----------|----------|-----------|------|---------|-------|
| emp_001 | New York | 15 | 5 | 2 | 20 |
| emp_001 | San Francisco | 8 | 2 | 0 | 10 |
| emp_002 | New York | 12 | 8 | 0 | 20 |
| emp_002 | London | 20 | 5 | 3 | 25 |
| emp_003 | San Francisco | 10 | 0 | 0 | 10 |

### Demo Users

| Role | ID | Name |
|------|----|------|
| Employee | emp_001 | Alice Johnson |
| Manager | mgr_001 | Sarah Williams |
