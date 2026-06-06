# ExampleHR — Time-Off Frontend

A time-off management frontend for ExampleHR that interfaces with an external HCM (Human Capital Management) system as the Source of Truth.

## Features

- **Employee View**: See balances per-location, submit time-off requests with optimistic updates
- **Manager View**: Review and approve/deny pending requests with real-time balance context
- **Optimistic Updates**: Instant UI feedback with graceful rollback on failure
- **Background Reconciliation**: Balances stay fresh via periodic sync with HCM
- **Defensive Data Layer**: Handles HCM timeouts, silent failures, and stale data
- **Mock HCM Endpoints**: Full simulation of HCM behaviors including anniversary bonuses and random failures

## Tech Stack

- **Next.js 16** (App Router)
- **MUI v9** (Material UI)
- **TanStack React Query v5** (data fetching & caching)
- **Zustand** (state management)
- **TypeScript**
- **Storybook** (UI documentation & testing)
- **Jest + Testing Library** (unit & component tests)

## Getting Started

```bash
# Install dependencies
yarn install

# Start development server
yarn dev

# Open http://localhost:3000
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `yarn dev` | Start development server |
| `yarn build` | Production build |
| `yarn start` | Start production server |
| `yarn lint` | Run ESLint |
| `yarn test` | Run Jest tests |
| `yarn test:watch` | Run tests in watch mode |
| `yarn test:coverage` | Run tests with coverage report |
| `yarn storybook` | Start Storybook on port 6006 |
| `yarn build-storybook` | Build static Storybook |

## Project Structure

```
src/
├── @types/             # TypeScript interfaces
├── app/
│   ├── api/hcm/       # Mock HCM API endpoints
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Main page
│   └── providers.tsx   # App providers
├── components/         # Reusable UI components
├── features/           # Feature modules
│   ├── Employee/       # Employee dashboard
│   └── Manager/        # Manager dashboard
├── service/            # API service layer
├── shared/hooks/       # React Query hooks
├── store/              # Zustand stores
└── theme/              # MUI theme
```

## Documentation

- [Technical Requirement Document (TRD)](./docs/TRD.md) — Architecture decisions, data flow, and test strategy

## Mock HCM Behaviors

The mock API simulates:
- **Latency**: Variable response times (100ms-2000ms)
- **Timeouts**: 5% chance of 503 responses
- **Insufficient balance rejection**: 8% chance
- **Silent failures**: 3% chance (success response but no actual processing)
- **Anniversary bonuses**: Trigger via API to simulate mid-session balance changes

## Key Design Decisions

1. **Optimistic updates with defensive rollback** — instant feedback, graceful recovery
2. **Dual-store pattern** (React Query + Zustand) — server state vs UI state separation
3. **Background reconciliation** — 30s polling to catch external HCM mutations
4. **Post-submit verification** — secondary balance read to catch silent failures
5. **Manager freshness guarantee** — 15s refresh interval for approval decisions
