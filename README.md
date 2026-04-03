# The Obsidian Ledger 

A High-Fidelity, RBAC-enabled Financial Intelligence Suite designed for the $100M Enterprise edge.

## Architecture

The project emphasizes performance and security by isolating heavy visual processes and strictly validating inbound ledger transactions. It maps data through morphological visual tools mimicking a "Selection Winning" internal tooling experience.

- **Framework**: `Next.js 15` Application Router for Server-Side structural advantages.
- **State Engine**: Abstracted via `Zustand` and `localStorage` to securely bind RBAC rules mapped to `"Viewer"` and `"Admin"`. All mutations pass directly through an integrated Zod Validation Schema layer.
- **Micro-UX & Motions**: Controlled by `Framer Motion` layout engines and `React Lenis` smooth scrolling. Fallbacks strictly unmount computationally heavy layouts instantly if `useIsMobile()` predicts a `<768px` device.
- **Analytic Abstractions**: Logic separated into strict mathematical utility structures fully covered by a Vitest harness. 

## Features
- **Zod Defense**: Strict schema validations on mock data injections preventing ledger malformation.
- **Audit Logging**: Any layout mutation (Ghost transactions, row deletions, role morphine) is permanently mapped to the state slice `useDashboard.auditLogs`.
- **Command Palette**: Rapid data filtration and admin operations via mac-like `Cmd/Ctrl+K` KBAR.
- **Predictive Horizons**: Visualized morphological Recharts components (`Perspective Switcher`) mapping past spending and projecting linear future fog arrays.

## Challenges Overcome
1. **Performance Jank**: Ensured `useIsMobile` enforces raw CSS outputs rather than scaling heavy Javascript logic to prevent typical Junior performance flaws.
2. **Component Morphing**: Integrated complicated Recharts syntax safely inside `AnimatePresence` arrays with `Framer Motion`, resolving strict mounting phase bugs for seamless user views.
3. **Data Pollution vs Analytics Mocking**: Built `lib/analytics.ts` isolating logic away from component rendering, preventing UI side-effects from failing Unit tests when `Ghost Transactions` simulate data streams.

## Workflow Execution

Ensure all `tailwindcss`, `recharts` and `vitest` dependencies are pulled contextually via:
```bash
npm install 
```

Verify tests run identically matching structural integrity:
```bash
npm run test
```

Boot the server natively to experience the hyper-minimalist interface:
```bash
npm run dev
```
