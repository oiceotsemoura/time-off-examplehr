# 09 — Deployment & Scripts

## Package Manager

**yarn** (mandatory — never use npm)

## Available Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `next dev` | Development server (hot reload) |
| `build` | `next build` | Production build |
| `start` | `next start` | Serve production build |
| `lint` | `eslint` | Code linting |
| `test` | `jest` | Run tests |
| `test:watch` | `jest --watch` | Tests in watch mode |
| `test:coverage` | `jest --coverage` | Tests with coverage report |
| `storybook` | `storybook dev -p 6006` | Storybook development |
| `build-storybook` | `storybook build` | Static Storybook build |

## Initial Setup

```bash
# Clone and install
git clone <repo>
cd time-off-frontend-examplehr
yarn install

# Development
yarn dev          # http://localhost:3000
yarn storybook    # http://localhost:6006
```

## Production Dependencies

| Package | Purpose |
|---------|---------|
| `next` | Framework |
| `react`, `react-dom` | UI runtime |
| `@mui/material`, `@mui/icons-material` | UI components |
| `@emotion/react`, `@emotion/styled` | CSS-in-JS (required by MUI) |
| `@tanstack/react-query` | Server state management |
| `zustand` | Client state management |
| `dayjs` | Date manipulation |
| `msw` | Mock Service Worker (used in dev/test) |

## Dev Dependencies

| Package | Purpose |
|---------|---------|
| `typescript` | Type checking |
| `eslint`, `eslint-config-next` | Linting |
| `jest`, `jest-environment-jsdom`, `ts-jest` | Testing |
| `@testing-library/*` | Component testing utilities |
| `@storybook/*`, `storybook` | Visual documentation |
| `tailwindcss`, `@tailwindcss/postcss` | Utility CSS (available, MUI is primary) |

## Environment Variables

No environment variables are required for development. The mock HCM runs inside Next.js itself.

To point to a real HCM in production:
```env
NEXT_PUBLIC_HCM_BASE_URL=https://hcm-api.company.com
```

## Production Build

```bash
yarn build    # Generates .next/
yarn start    # Serves at http://localhost:3000
```

## CI/CD Guidelines

### Recommended Pipeline

```yaml
steps:
  - name: Install
    run: yarn install --frozen-lockfile

  - name: Lint
    run: yarn lint

  - name: Test
    run: yarn test --ci --coverage

  - name: Build
    run: yarn build

  - name: Storybook Build
    run: yarn build-storybook
```

### Quality Gates

- ✅ Zero lint errors
- ✅ All tests passing
- ✅ Build without errors
- ✅ Storybook builds without errors

## System Requirements

- Node.js >= 20.x
- Yarn >= 1.22
