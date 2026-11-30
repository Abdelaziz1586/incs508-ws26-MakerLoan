# MakerLoan Prototype — Architecture & Concurrent Task Split

This prototype implements the conflict-free frontend foundation for **M1/SRS.md** using **React + TypeScript + Vite** and zero-license-cost open-source dependencies (`react`, `react-router-dom`, `lucide-react`) in compliance with **R15**.

---

## 1. How Centralized Styling Works (Easy Global Edits)

No page should have its own `.css` file or ad-hoc color/font values. All visual styling is centralized in two layers:

1. **Design Tokens — `src/styles/tokens.css`**
   - Edit CSS variables in `:root` to change the **entire app's** brand color, background surfaces, typography, spacing, border radius, shadows, or status badge colors (`Available`, `Reserved`, `Checked-out`, `Undergoing-repairs`, `Overdue`).
2. **Global Layout & Primitive Styles — `src/styles/layout.css` & `src/styles/ui.css`**
   - Ready-made layout classes: `.stack`, `.stack-sm`, `.stack-lg`, `.row`, `.row-between`, `.row-wrap`, `.grid-2`, `.grid-3`, and `.catalogue-grid` (pre-configured for **R03**: 1–2 columns on mobile 360–420px, 3–4 columns on landscape/desktop).
   - Reusable React components in `src/components/ui/`: `PageHeader`, `Card`, `Button`, `StatusBadge`, `AlertBanner`, `FormField`, `Modal`, `EmptyState`.

> **Rule of thumb:** Compose pages exclusively with `src/components/ui/*` + `.stack` / `.row` / `.grid-*` classes. To restyle all pages later, you only modify `src/styles/tokens.css` (or one component in `src/components/ui/`).

---

## 2. How Merge Conflicts Are Prevented

The shared base is **already wired together** so neither developer needs to edit shared files concurrently:

- **Pre-wired routes & nav:** `src/app/routes.ts`, `src/App.tsx`, and `src/components/layout/AppLayout.tsx` already register every route and navigation link.
- **Frozen shared data contracts:** `src/types/domain.ts`, `src/data/seedData.ts`, `src/utils/dates.ts`, and `src/utils/eligibility.ts` define all entities, seed personas/items, and shared R04/R09/R13 validation helpers.
- **Single shared state store:** `src/context/MakerLoanContext.tsx` and `src/context/useMakerLoan.ts` expose `equipment`, `reservations`, `loans`, `notifications`, `clearances`, `users`, `currentUser`, `simulatedNow`, and their state updaters via `useMakerLoan()`.
- **Pre-wired background hooks:** `AppLayout.tsx` already invokes `useReservationAutoExpiry()` and `useOverdueMonitor()` so Youssef and Kareem only edit inside their own feature folders.
- **Built-in Demo Control Bar:** Switch University SSO personas (Student with overdue loan, Clean Student, Staff, Student Assistant, Safety Officer) and advance the Simulated Clock (`+6h`, `+24h`, `Reset`) to test time-based SRS rules (**R05**, **R10**, **R11**) without waiting real hours.

---

## 3. Concurrent Task Split — Youssef vs. Kareem

### Youssef — Track A: Borrower Discovery, University SSO & Reservations (`F1` + `F2`)
**Editable Folder Ownership (ONLY edit files inside these folders):**
- `src/features/catalogue/`
- `src/features/reservations/`
- `src/features/auth/`

| Feature | Req ID | Deliverable & Acceptance Criteria | Files |
| :--- | :--- | :--- | :--- |
| **F1** | **R01** | Filter bar on Catalogue: equipment category, take-home policy (`Take-Home` / `Maker-Space Only`), availability/status, and search. | `src/features/catalogue/CataloguePage.tsx` |
| **F1** | **R02** | Display live status badge (`Available`, `Reserved`, `Undergoing-repairs`, `Checked-out`) on cards & detail view; display `expectedReturnDate` when `Checked-out`. | `CataloguePage.tsx`, `EquipmentDetailPage.tsx` |
| **F1** | **R03** | Use `.catalogue-grid` and verify responsive layout: 1–2 columns on mobile portrait (360–420px), 3–4 columns on landscape/desktop. | `CataloguePage.tsx` |
| **F2** | **R04** | Authenticated-only reservation request form on Equipment Detail (pickup & return date/time pickers, role max loan period via `validateBorrowEligibility()`, updates reservation + item status to `Reserved`). | `EquipmentDetailPage.tsx`, `MyReservationsPage.tsx` |
| **F2** | **R05** | Auto-cancel uncollected `Active` reservations 24 hours after scheduled `pickupDate` (set `Expired` and restore equipment to `Available`), plus manual cancel button on My Reservations. | `src/features/reservations/useReservationAutoExpiry.ts`, `MyReservationsPage.tsx` |
| **F2** | **R06** | University Identity Management SSO login flow (no local passwords stored; simulated University SSO redirect/selection). | `src/features/auth/LoginPage.tsx` |

---

### Kareem — Track B: Loan Desk Operations, Overdue/Notifications & Safety (`F3` + `F4` + `F5`)
**Editable Folder Ownership (ONLY edit files inside these folders):**
- `src/features/loanDesk/`
- `src/features/overdue/`
- `src/features/safety/`

| Feature | Req ID | Deliverable & Acceptance Criteria | Files |
| :--- | :--- | :--- | :--- |
| **F3** | **R07** | Check-Out form supporting either an `Active` reservation OR a walk-in borrower + available item; verifies borrower, creates `Loan`, marks reservation `Collected`, updates item to `Checked-out` with `expectedReturnDate`. | `src/features/loanDesk/LoanDeskPage.tsx` |
| **F3** | **R08** | Check-In form for `Active`/`Overdue` loans: records physical condition (`Good`, `Damaged`, `Missing Parts`), marks loan `Returned`, updates equipment status (`Available`, with optional repair status flag if damaged). | `src/features/loanDesk/LoanDeskPage.tsx` |
| **F3** | **R09** | Enforce overdue borrower block on Check-Out via `validateBorrowEligibility()` with clear Overdue Restriction message (also shared with Youssef's R04 reservation form). | `src/features/loanDesk/LoanDeskPage.tsx` |
| **F4** | **R10** | Automatically mark `Active` loans past `dueDate` as `Overdue` inside `useOverdueMonitor()`, and render borrower loan status table on My Loans page. | `src/features/overdue/useOverdueMonitor.ts`, `MyLoansPage.tsx` |
| **F4** | **R11** | Generate deduplicated return reminder notifications (`reminder_24h` when <=24h before deadline; `overdue_daily` every day overdue) and build Notifications panel with unread/mark-read controls. | `src/features/overdue/useOverdueMonitor.ts`, `NotificationsPage.tsx` |
| **F4** | **R12** | Catalogue updates immediately (<3s, synchronous shared state) whenever Desk Check-Out/In modifies `equipment`. | Guaranteed via shared `MakerLoanContext` |
| **F5** | **R13** | Enforce safety clearance blocking on safety-restricted categories (`Power Tools`, `Laser & Fabrication`) via `validateBorrowEligibility()`, showing clear warning message. | `LoanDeskPage.tsx` + `src/utils/eligibility.ts` (shared) |
| **F5** | **R14** | Staff/Safety Officer matrix to record (grant) or revoke borrower safety briefing clearances per category. | `src/features/safety/SafetyClearancePage.tsx` |
| **F5** | **R15** | Zero-license-cost open-source stack (`react`, `vite`, `typescript`, `react-router-dom`, `lucide-react`) ready for university static/container hosting. | `package.json`, `vite.config.ts` |

---

## 4. Recommended Git Workflow

1. Create two separate branches from this base commit:
   - Youssef: `git checkout -b feat/youssef-catalogue-reservations`
   - Kareem: `git checkout -b feat/kareem-loandesk-overdue-safety`
2. Stay inside your own `src/features/*` folders.
3. Because both use `useMakerLoan()` + `validateBorrowEligibility()` + `src/components/ui/*`, merging both branches back into your main branch should produce **zero merge conflicts** and immediately integrate end-to-end (e.g., reserving an item in Youssef's Catalogue -> checking it out in Kareem's Loan Desk -> seeing `Checked-out` + return date in Youssef's Catalogue -> advancing Sim Clock `+24h` -> seeing `Overdue` + notification in Kareem's tabs -> blocking new reservation in Youssef's flow!).
