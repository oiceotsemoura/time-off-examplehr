# Specs — ExampleHR Time-Off Frontend

This directory contains the complete project specifications. Each file represents a domain of architectural and implementation decisions.

## Structure

```
specs/
├── README.md                    # This file (index)
├── CREATION-PROMPT.md           # The prompt used to create this project
├── 01-project-overview.md       # Overview, motivation, and scope
├── 02-architecture.md           # Stack, folder structure, technical decisions
├── 03-data-layer.md             # Dual-store, cache, reconciliation, optimistic updates
├── 04-hcm-api.md                # Mock HCM: endpoints, contracts, failure simulation
├── 05-components.md             # UI components, props, visual states
├── 06-features.md               # Features (Employee/Manager), user flows
├── 07-testing.md                # Testing strategy, coverage, Storybook
├── 08-theming.md                # MUI theme, design tokens
└── 09-deployment.md             # Scripts, build, CI/CD guidelines
```

## Usage

These specs serve as the **source of truth for implementation**. Any AI agent or developer who needs to understand or modify the project should consult these files before acting.
