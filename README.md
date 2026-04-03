# Obsidian Ledger

A high-fidelity, RBAC-enabled personal finance dashboard built as a Frontend Developer Intern assignment submission for **Zorvyn FinTech**.

> **Submitted by:** Aashish Vatwani · aashishvatwani6@gmail.com

---

## Overview

Obsidian Ledger is a premium finance dashboard that lets users track income, expenses, and spending patterns through interactive charts, real-time analytics, and role-based access controls — all on the frontend with zero backend dependency.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 (strict — zero `tsc` errors) |
| State | Zustand 5 + `persist` middleware (localStorage) |
| Validation | Zod 4 — every transaction mutation is schema-guarded |
| Charts | Recharts 3 — 7 distinct chart types |
| Animations | Framer Motion 12 + GSAP 3 |
| Smooth Scroll | Lenis |
| Styling | Tailwind CSS v4 + custom CSS design tokens |
| Testing | Vitest 4 — 11 unit tests, all passing |

---

## Features

### Dashboard Overview
- **5 Summary Cards** — Net Balance, Total Income, Total Expenses, Savings Rate, Transaction Count — all computed from live data
- 7 unique chart visualisations (detailed below)

### Charts & Visualisations
| Chart | Type | Description |
|---|---|---|
| **Observation Engine** | Area / Bar / Radar / Bar | 4-lens switcher: Pulse (spend by weekday), Density (by category), Radar (time-of-day), Flow (income vs expenses) |
| **Monthly Cash Flow** | Grouped Bar | Income vs expenses for the last 6 months |
| **Expense by Category** | Donut / Pie | % breakdown of spending across 6 categories |
| **Predictive Horizon** | Area | 90-day cash-flow projection with fog overlay |
| **Spend Frequency** | Heatmap (CSS) | Day × time-of-day spend intensity matrix |
| **Spend Distribution** | Histogram | Transaction count by amount range ($0–$500+) |

### Transactions Section
- Full list with **income/expense type badges** and **category colour coding**
- **Filter bar** — filter by type (income/expense) and category
- **Sort** — by date or amount, ascending/descending
- **Search** via Cmd+K command palette
- **CSV export** (real file download)
- **JSON export** via command palette
- **Add transaction** (Admin only) — inline modal with Zod validation
- **Delete transaction** (Admin only) — hover-reveal trash button
- Empty-state illustrated message

### Insights Section
4 real-time computed insight cards:
- **Top Spend** — highest spending category + amount
- **Monthly Δ** — expense delta vs previous month (%)
- **Savings Rate** — `(income − expenses) / income × 100`
- **Pending** — count of unsettled transactions

### Role-Based UI (RBAC)
Simulated frontend roles — switch via the floating pill or Cmd+K palette:

| Feature | Viewer | Admin |
|---|---|---|
| View dashboard | ✅ | ✅ |
| Filter & search | ✅ | ✅ |
| Add transactions | ❌ | ✅ |
| Delete transactions | ❌ | ✅ |
| Simulate ghost tx | ❌ | ✅ |
| Export CSV/JSON | ✅ | ✅ |

Role changes are persisted to localStorage and logged to the audit trail.

### State Management (Zustand)
- `role` — current RBAC role
- `transactions` — full transaction list (40 mock entries, income + expense)
- `ghostTransaction` — simulation cache (injected at top of list)
- `searchQuery` — synced with command palette input
- `filterCategory` / `filterType` / `sortKey` / `sortDir` — filter/sort state
- `auditLogs` — last 50 mutation events

### Data Persistence
- Role and audit logs persisted via Zustand `persist` (localStorage key: `obsidian-ledger-v2`)
- Mock transactions regenerated on each hydration to avoid stale state

### Optional Enhancements Implemented
- ✅ Dark mode (only mode — deep void aesthetic)
- ✅ Data persistence (localStorage via Zustand)
- ✅ CSV + JSON export
- ✅ Animations and transitions (Framer Motion + GSAP)
- ✅ Advanced filtering and sorting
- ✅ Ghost Transaction simulation (mock API injection)
- ✅ Audit log trail
- ✅ Command palette (Cmd/Ctrl+K)

---

## Setup

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Run unit tests (Vitest)
npm run test
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── globals.css         # Design tokens, glassmorphism, grid bg
│   ├── layout.tsx          # Full SEO metadata, font setup
│   └── page.tsx            # Root page
├── components/
│   ├── CommandPalette.tsx  # Cmd+K palette (search, role switch, export)
│   ├── dashboard/
│   │   ├── BentoGrid.tsx          # Main layout + summary cards
│   │   ├── PerspectiveSwitcher.tsx # 4-lens chart engine
│   │   ├── InsightCards.tsx       # 4 computed insight cards
│   │   ├── MonthlyFlow.tsx        # Income vs expenses (6 months)
│   │   ├── DonutChart.tsx         # Expense category breakdown
│   │   ├── PredictiveHorizon.tsx  # Cash-flow projection
│   │   ├── FrequencyHeatmap.tsx   # Day × time heatmap
│   │   ├── SpendHistogram.tsx     # Amount range distribution
│   │   ├── TransactionList.tsx    # Full transaction panel
│   │   ├── AuditLog.tsx           # Mutation event trail
│   │   └── RoleSwitcher.tsx       # Floating role pill
│   ├── ui/
│   │   ├── GlassCard.tsx          # 3D tilt glassmorphism card
│   │   ├── MagneticButton.tsx     # Magnetic hover button
│   │   └── PulseRing.tsx          # Animated live indicator
│   ├── providers/
│   │   └── SmoothScrolling.tsx    # React Lenis provider
│   └── visuals/
│       └── Scene.tsx              # Background: image + GSAP blobs + grid
├── hooks/
│   └── useIsMobile.ts      # Performance gate (<768px kills heavy JS)
├── lib/
│   ├── analytics.ts        # Pure math utilities (6 functions)
│   ├── analytics.test.ts   # Vitest coverage (11 tests, all passing)
│   ├── mockData.ts         # 40 transactions (income + expense)
│   ├── schema.ts           # Zod validation schemas
│   └── utils.ts            # cn, formatCurrency, formatDate
└── store/
    └── useDashboard.ts     # Zustand store — single source of truth
```

---

## Design Decisions

- **Performance gate** — `useIsMobile()` unmounts heavy Framer Motion animations on `<768px` devices, falling back to raw CSS
- **No layout animations on mobile** — all `GlassCard` 3D tilt effects are disabled below 768px
- **Recharts v3 explicit heights** — all `ResponsiveContainer` instances use explicit pixel heights (never `height="100%"` inside unmeasured flex parents) to prevent the `-1px` dimension bug
- **Zod layer** — every `addTransaction` call passes through `TransactionSchema.safeParse()`. Rejections are captured in the audit log
- **Storage key versioning** — store key is `obsidian-ledger-v2` to avoid hydration conflicts from the old schema that lacked the `type` field

---

## Test Results

```bash
npm run test

✓ src/lib/analytics.test.ts (11 tests) — all passing
  ✓ calculateHighestSpendingCategory (3)
  ✓ calculateNetFlow (2)
  ✓ calculateSavingsRate (2)
  ✓ calculateMonthlyFlow (1)
  ✓ calculateCategoryBreakdown (2)
  ✓ calculateMonthlyComparison (1)
```
