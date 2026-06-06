# 01 — Project Overview

## Project Name

**ExampleHR — Time-Off Frontend**

## Motivation

Build a frontend module for time-off management that integrates with an external HCM (Human Capital Management) system. The HCM is the Source of Truth for balance data, but the frontend must deliver an instant user experience.

## Core Problem

The HCM has 200ms–2000ms latency. The frontend must:

1. Display balances that feel **instant and accurate**
2. Provide **immediate feedback** on request submission
3. **Gracefully recover** when the HCM contradicts the optimistic state
4. Handle **background mutations** (e.g., anniversary bonuses) that change balances without frontend involvement

## Scope

### In Scope (MVP)

- Employee Dashboard: view balances, submit requests, view history
- Manager Dashboard: approve/deny requests, view team balances
- Mock HCM API with realistic failure simulation
- Optimistic updates with visual rollback
- Background reconciliation (30s polling)
- Storybook with complete state coverage
- Unit, component, and integration tests

### Out of Scope (Future)

- WebSocket/SSE for real-time updates
- Service Worker for offline support
- Authentication/authorization
- i18n (multi-language)
- Rollback analytics

## Personas

| Persona | Actions | Expectations |
|---------|---------|-------------|
| **Employee** | View balances, submit time-off, check status | Instant UI, clear success/failure feedback |
| **Manager** | Review pending requests, approve/deny, view team balances | Always-fresh data at decision time |

## Design Principles

1. **Optimism with honesty** — show expected result immediately, but never lie for too long
2. **Defensiveness** — never trust a success response alone; always verify
3. **Transparency** — when something went wrong, show it clearly to the user
4. **Resilience** — HCM failures must not crash the UI; automatic retry + degraded state
