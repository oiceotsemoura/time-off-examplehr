# 08 — Theming

## Design System

The project uses the **MUI Theme System** with custom tokens to ensure visual consistency.

## Design Tokens

### Colors

| Token | Value | Usage |
|-------|-------|-------|
| `primary` | `#1976d2` | Buttons, links, highlights |
| `primaryDark` | `#115293` | Hover states |
| `primaryLight` | `#4791db` | Subtle backgrounds |
| `secondary` | `#dc004e` | Secondary actions |
| `success` | `#2e7d32` | Approved status, confirmations |
| `warning` | `#ed6c02` | Pending status, stale indicators |
| `error` | `#d32f2f` | Denied status, rolled-back, errors |
| `info` | `#0288d1` | Optimistic-pending status |
| `background` | `#f5f5f5` | Page background |
| `surface` | `#ffffff` | Cards, dialogs |
| `textPrimary` | `#1a1a1a` | Primary text |
| `textSecondary` | `#666666` | Auxiliary text |
| `border` | `#e0e0e0` | Borders |

### Spacing

| Token | Value |
|-------|-------|
| xs | 4px |
| sm | 8px |
| md | 16px |
| lg | 24px |
| xl | 32px |

### Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| sm | 4px | Chips |
| md | 8px | Buttons, inputs |
| lg | 12px | Cards |
| xl | 16px | Dialogs |

## Typography

| Variant | Weight | Size | Usage |
|---------|--------|------|-------|
| h1 | 700 | 2rem | Page titles |
| h2 | 600 | 1.5rem | Large numbers (balance) |
| h3 | 600 | 1.25rem | Card titles |
| body1 | 400 | 1rem | Default text |
| body2 | 400 | 0.875rem | Secondary text |

**Font family**: `"Inter", "Roboto", "Helvetica", "Arial", sans-serif`

## Component Overrides

### MuiButton
- `textTransform: 'none'` — no UPPERCASE
- `borderRadius: 8px`
- `fontWeight: 600`

### MuiCard
- `borderRadius: 12px`
- `boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)'` — subtle

### MuiChip
- `borderRadius: 4px` — more squared than default

## Layout Design Patterns

### Sidebar
- Width: `210px`, white background
- Border-right: `1px solid #ebebeb`
- Logo: 30x30 black square with white letter + brand name
- Nav items: Rounded `ListItemButton`, active bg `#f0f0ee`
- User card: Avatar + name + role at bottom

### Dashboard Cards
- White background, `border: 1px solid #e8e8e8`, `borderRadius: 8px`
- Labels: 11px uppercase, `letterSpacing: 0.06em`, color `#999`
- Numbers: 36px, weight 700
- Progress bars: 3px height, rounded

### Request Table
- White container, `border: 1px solid #e8e8e8`, rounded
- Header: 11px uppercase, color `#aaa`
- Row separator: `1px solid #f0f0f0`
- Hover: `bgcolor: #fafafa`
- Status badges: Colored pills with `borderRadius: 12px`

### Status Badge Colors
| Status | Text Color | Background |
|--------|-----------|-----------|
| Pending | `#92400e` | `#fef3c7` |
| Approved | `#065f46` | `#d1fae5` |
| Denied | `#991b1b` | `#fee2e2` |
| Cancelled | `#374151` | `#f3f4f6` |

### Page Background
- Main area: `#f8f8f6` (warm light gray)

## Themes

### Light Theme (default)
- Light gray background (`#f5f5f5`)
- White cards
- Dark text

### Dark Theme (defined, not active by default)
- Background `#121212`
- Cards `#1e1e1e`
- Lighter primary (`#90caf9`)

## Provider

```typescript
// src/components/AppThemeProvider/index.tsx
<ThemeProvider theme={lightTheme}>
  <CssBaseline />
  {children}
</ThemeProvider>
```

`CssBaseline` applies CSS reset and sets the theme background colors.
