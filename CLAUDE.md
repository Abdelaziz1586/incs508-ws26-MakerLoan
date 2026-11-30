# Workspace Rules & Engineering Guide (`CLAUDE.md`)

This document defines the shared conventions for **all developers and AI coding agents** (including Claude Code) working in `incs508-ws26-MakerLoan`. Follow these rules strictly so concurrent work stays conflict-free, consistently styled, and traceable to `M1/SRS.md`.

---

## 1. Project Context & Requirements (`M1/SRS.md`)

- **Requirements Source of Truth (READ-ONLY):** `M1/SRS.md` (Features **F1–F5**, Requirements **R01–R15**).
  - **STRICT RULE — NEVER MODIFY `M1/SRS.md`:** Treat `M1/SRS.md` as a **strictly READ-ONLY** document. Never edit, overwrite, reformat, append to, or delete `M1/SRS.md` under any circumstances unless the user explicitly overrides this rule.
- **Prototype Location:** `M1/prototype/` (frontend-only React + TypeScript + Vite).
- **R15 Budget / Licensing Constraint:** Only use open-source, zero-license-cost dependencies (currently `react`, `react-dom`, `react-router-dom`, `lucide-react`, `vite`, `typescript`, `oxlint`). Never introduce paid libraries or proprietary SDKs.
- **R06 Authentication Constraint:** Authentication must simulate the University Identity Management Service (SSO). Never add local password inputs or store passwords in state or `localStorage`.

---

## 2. Centralized Styling Rules (Mandatory)

To allow easy global restyling without modifying multiple pages:

1. **Do NOT create per-page CSS files** or hardcode colors, border radii, shadows, or font sizes in feature components.
2. **Design Tokens (`M1/prototype/src/styles/tokens.css`):** Edit CSS custom properties in `:root` to change global colors, surfaces, typography, spacing, radii, shadows, or status badge themes.
3. **Shared Layout & UI Styles:** Use utility classes from `M1/prototype/src/styles/layout.css` (`.stack`, `.stack-sm`, `.stack-lg`, `.row`, `.row-between`, `.row-wrap`, `.grid-2`, `.grid-3`, `.catalogue-grid`) and `M1/prototype/src/styles/ui.css`.
4. **Shared UI Primitives (`M1/prototype/src/components/ui/`):** Build pages using `PageHeader`, `Card`, `Button`, `StatusBadge`, `AlertBanner`, `FormField`, `Modal`, and `EmptyState`.
5. **R03 Mobile Responsiveness:** Every page must render cleanly down to `360px–420px` mobile portrait width without horizontal overflow (`scrollWidth <= innerWidth`). Catalogue cards must use `.catalogue-grid`.

---

## 3. Conflict-Free Architecture & Ownership

Shared wiring is pre-configured so contributors do not collide on core files. See `M1/prototype/COLLABORATION_SPLIT.md` for full requirement tables.

### Pre-Wired Shared Layer (Avoid Editing Concurrently)
- **Routes & Navigation:** `src/app/routes.ts`, `src/App.tsx`, `src/components/layout/AppLayout.tsx`, `src/components/layout/DemoControlBar.tsx`
- **Domain Types & Seed Data:** `src/types/domain.ts`, `src/data/seedData.ts`
- **Shared Store & Utilities:** `src/context/MakerLoanContext.tsx`, `src/context/useMakerLoan.ts`, `src/utils/dates.ts`, `src/utils/eligibility.ts`

### Feature Ownership Boundaries
- **Youssef (`F1` + `F2` | `R01–R06`):**
  - `src/features/auth/` (`LoginPage.tsx`)
  - `src/features/catalogue/` (`CataloguePage.tsx`, `EquipmentCard.tsx`, `EquipmentDetailPage.tsx`)
  - `src/features/reservations/` (`MyReservationsPage.tsx`, `useReservationAutoExpiry.ts`)
- **Kareem (`F3` + `F4` + `F5` | `R07–R15`):**
  - `src/features/loanDesk/` (`LoanDeskPage.tsx`)
  - `src/features/overdue/` (`MyLoansPage.tsx`, `NotificationsPage.tsx`, `useOverdueMonitor.ts`)
  - `src/features/safety/` (`SafetyClearancePage.tsx`)

### Cross-Feature Rules
- Always enforce borrowing blocks (`R04` max loan days, `R09` overdue block, `R13` safety clearance) using `validateBorrowEligibility()` from `src/utils/eligibility.ts`.
- Read and mutate shared data exclusively via `useMakerLoan()` so `R12` (catalogue status updates within 3s) works synchronously across features.
- Use `simulatedNow` from `useMakerLoan()` instead of `new Date().toISOString()` for time checks so `DemoControlBar` (`+6h`, `+24h`, `Reset`) can test `R05`, `R10`, and `R11`.

---

## 4. TypeScript, Lint & Verification Checklist

`tsconfig.app.json` enables `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUnusedLocals`, and `noUnusedParameters`:
- Use `import type { ... }` for type-only imports.
- Do not use TypeScript `enum`; use union types and `const` maps (as in `src/types/domain.ts`).
- Keep hooks separated from component exports to satisfy `oxlint` Fast Refresh rules (`react/only-export-components`), and avoid impure calls like `Date.now()` inside React render bodies (`react/purity`).
- Before considering any task done, run inside `M1/prototype`:
  ```bash
  npm run build
  npm run lint
  ```
  Both must exit `0` with **0 errors and 0 warnings**, and UI changes should be verified in a running browser (`npm run dev`).

---

## 5. Mandatory AI Usage Logging (`AI-USE.md`)

Every human contributor and AI agent **must** record every AI-assisted prompt and verification summary in the root `AI-USE.md` file (see `AI-USE.md` for the full project log).

Whenever you complete AI-assisted work, append a new entry to `AI-USE.md` using this **exact** format:

```markdown
---

# AI Usage Record

| **Date** | `YYYY-MM-DD` |
|---|---|
| **Student** | `<Student Name>` |
| **Tool** | `<AI Tool>` |
| **Related Requirement** | `<REQ-ID>` |

### Prompt

> <Prompt text>

### Verification, Testing & Modifications

<Describe how the output was reviewed, verified, tested, modified, and incorporated into the final work.>

---
```

**Logging Rules:**
- Record the **actual prompt** used (not a paraphrase).
- Reference specific **SRS Requirement IDs** (`R01`–`R15` / `F1`–`F5`) or governance scope.
- Only report tests, builds, linters, and browser checks in `Verification, Testing & Modifications` that were actually run after the final edit, along with any manual fixes made to AI-generated code.
