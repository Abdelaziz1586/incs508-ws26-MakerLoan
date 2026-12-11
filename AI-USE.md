# AI Usage Log — MakerLoan (`incs508-ws26-MakerLoan`)

All team members and AI coding agents contributing to this repository must log every AI-assisted task below using the **exact template** provided. Append new records chronologically at the bottom of this file.

## Template (Copy for Every New Entry)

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

## Recorded Entries

---

# AI Usage Record

| **Date** | `2026-11-30` |
|---|---|
| **Student** | `Youssef` |
| **Tool** | `Antigravity (Gemini 4 Hydrogen)` |
| **Related Requirement** | `F1–F5 / R01–R15 (Prototype Foundation, Centralized Styling & Concurrent Split)` |

### Prompt

> You're going to create a simple prototype (frontend only using React + Typescript/Vite) that will satisfy and fulfil all of the features/requirements in the M1/SRS.md
>
> First create a folder called `prototype` inside of `M1` and initialise a React project
>
> Analyze the SRS deeply and have a very good understanding
>
> Don't work on the whole SRS prototype yet, me and my friend are gonna work and finish it together, what I want you to do rn is make a base that will not make us have conflicts in our work/styling of the pages
>
> I want everything to be centralized so if we want to change the styles of the pages we can do so easily with no over-engineering/large modifications
>
> Then split the tasks of this prototype, who works on what feature and requirements, me and my friend Kareem are working on it
>
> Split it so we can both work concurrently with no issues

### Verification, Testing & Modifications

- Reviewed `M1/SRS.md` (`F1–F5`, `R01–R15`) and scaffolded `M1/prototype` with React, TypeScript, Vite, `react-router-dom`, and `lucide-react` (open-source, zero-license-cost dependencies satisfying `R15`).
- Created centralized design tokens (`src/styles/tokens.css`), layout utilities including `.catalogue-grid` for `R03` (`src/styles/layout.css`), UI styling (`src/styles/ui.css`), and shared UI primitives (`src/components/ui/`).
- Defined shared contracts (`src/types/domain.ts`), seed scenarios (`src/data/seedData.ts`), shared eligibility logic (`src/utils/eligibility.ts`), `localStorage`-backed context (`src/context/MakerLoanContext.tsx` & `src/context/useMakerLoan.ts`), pre-wired routes (`src/app/routes.ts`, `src/App.tsx`), app shell with SSO persona switcher and simulated clock (`src/components/layout/`), and `M1/prototype/COLLABORATION_SPLIT.md`.
- Modified context exports by extracting `useMakerLoan` into `src/context/useMakerLoan.ts` to eliminate an `oxlint` Fast Refresh warning, and removed unused Vite template assets.
- Verified with `npm run build` (`tsc -b && vite build`), `npm run lint` (`oxlint`: 0 warnings, 0 errors across 31 files), and `npx vite --port 5179` (`HTTP 200`).

---

# AI Usage Record

| **Date** | `2026-11-30` |
|---|---|
| **Student** | `Youssef` |
| **Tool** | `Antigravity (Gemini 4 Hydrogen)` |
| **Related Requirement** | `F1 (R01, R02, R03), F2 (R04, R05, R06), R09, R12, R13` |

### Prompt

> Finish Youssef's tasks and make sure everything is 100% correct

### Verification, Testing & Modifications

- Implemented Youssef's feature modules strictly within `src/features/auth/`, `src/features/catalogue/`, and `src/features/reservations/`:
  - `LoginPage.tsx` (`R06`): Simulated University Identity Management SSO lookup and quick-select accounts with zero password inputs or storage, plus redirect preservation.
  - `CataloguePage.tsx` & `EquipmentCard.tsx` (`R01`, `R02`, `R03`, `R12`): Search and filtering by category, take-home policy (`Take-Home` / `Maker-Space Only`), and availability status (`Available`, `Reserved`, `Checked-out`, `Undergoing-repairs`), showing expected return dates for checked-out items and responsive grid columns.
  - `EquipmentDetailPage.tsx` (`R02`, `R04`, `R09`, `R13`): Reservation pickup/return form gated behind SSO, enforcing role max loan duration (`R04`), overdue borrowing blocks (`R09`), and safety clearance blocks (`R13`) via `validateBorrowEligibility()`, with live catalogue state updates (`R12`).
  - `MyReservationsPage.tsx` & `useReservationAutoExpiry.ts` (`R04`, `R05`): Status tabs, 24-hour pickup hold countdown, borrower cancellation, and automatic expiration of reservations uncollected 24 hours past scheduled pickup time.
- Modified `.card` in `src/styles/ui.css` to add `min-width: 0` preventing grid overflow on `360–420px` mobile screens, replaced `Date.now()` with a deterministic ID generator to fix an `oxlint` purity warning, and added a `Sync to Current Time` button when the simulated clock jumps ahead.
- Verified via `npm run build` (`0` errors), `npm run lint` (`oxlint`: `0` warnings, `0` errors across 32 files), and automated live browser testing on `http://localhost:5173/` covering desktop (`1280x800`, 4 columns), mobile (`375x812`, 1 column, `scrollWidth <= 375`), filtering, SSO login without passwords, reservation creation/cancellation, role max-loan rejection, `R13`/`R09` blocks, and `+24h` Sim Clock auto-expiry (`R05`).

---

# AI Usage Record

| **Date** | `2026-11-30` |
|---|---|
| **Student** | `Youssef` |
| **Tool** | `Antigravity (Gemini 4 Hydrogen)` |
| **Related Requirement** | `Project Governance & Documentation (AI-USE.md, CLAUDE.md, AGENTS.md)` |

### Prompt

> Great, now prepare the `AI-USE.md`
>
> [AI Usage Record template]
>
> Add this in the `AI-USE.md` so other people also follow it, including you
>
> After that, add the prompts of the work of this chat in the `AI-USE.md` file following the format above
>
> Make CLAUDE.md and AGENTS.md so all people/agents work in the same way, make sure you include the log of `AI-USE.md` there too

### Verification, Testing & Modifications

- Populated `AI-USE.md` at the repository root with the standardized `AI Usage Record` template and logged all prompts and verified outputs from this session.
- Created unified workspace guidelines in `CLAUDE.md` and `AGENTS.md` covering `M1/SRS.md` traceability, centralized styling rules, Youssef/Kareem conflict-free feature ownership, TypeScript/lint verification checks, and the mandatory `AI-USE.md` logging policy and template.
- Reviewed all three Markdown files directly to confirm formatting consistency, accurate file paths, and matching rules across `CLAUDE.md`, `AGENTS.md`, and `AI-USE.md`.

---

# AI Usage Record

| **Date** | `2026-11-30` |
|---|---|
| **Student** | `Abdelaziz` |
| **Tool** | `Antigravity (Gemini 4 Hydrogen)` |
| **Related Requirement** | `Project Governance & Documentation (AGENTS.md, CLAUDE.md)` |

### Prompt

> Add the AGENTS.md and CLAUDE.md the rule of NEVER touching the `SRS.md` so that it's basically marked as a READONLY file

### Verification, Testing & Modifications

- Updated Section 1 (`Project Context & Requirements`) in both `AGENTS.md` and `CLAUDE.md` to mark `M1/SRS.md` as `(READ-ONLY)` and add a strict rule prohibiting editing, overwriting, reformatting, appending to, or deleting `M1/SRS.md`.
- Read back lines 1–20 of both `AGENTS.md` and `CLAUDE.md` after editing to verify the rule is identical and formatted properly in both files.

---

# AI Usage Record

| **Date** | `2026-11-30` |
|---|---|
| **Student** | `Kareem` |
| **Tool** | `Claude Code (Claude Sonnet 5.5)` |
| **Related Requirement** | `F3–F5 / R07–R15, plus shared styling pass` |

### Prompt

> execute this, don't push, just commit and give me the report.
>
> (Attached: TRACK-B-EXECUTION.md, the Track B execution spec covering the Loan Desk, overdue monitor, notifications, safety clearances and a light design pass.)

### Verification, Testing & Modifications

- Built the loan desk (check-out, check-in, repairs), the overdue monitor hook, My Loans, Notifications and Safety Clearances pages, then the shared styling pass.
- After the final edit, `npm run build` and `npm run lint` both exited 0 with no warnings or errors. Checks run: no "Skeleton Page" or "TODO" text in my pages, `validateBorrowEligibility` used in the loan desk, no `Date.now` or `new Date()` in `src/features`, no `Inter` or `#2563eb` in tokens, no `style={` in `src/components/ui`, no new CSS or package files, `M1/SRS.md` unchanged.
- Browser checks were not run because the Chrome extension was not connected. The overdue and reminder logic was checked by reasoning against the seed data only.
- The `unslop` and `frontend-design` skills could not be installed (the install command was blocked), so I did the text cleanup by hand: replaced em dashes in select labels and kept requirement IDs out of UI text.
- Shared styling files changed in the design pass, so Youssef should recheck his pages: `src/styles/tokens.css`, `ui.css`, `layout.css`, `src/components/ui/AlertBanner.tsx`, `EmptyState.tsx`, and `DemoControlBar.tsx`.

---


---

# AI Usage Record

| **Date** | `2026-12-11` |
|---|---|
| **Student** | `Team (M2 Prototype Update)` |
| **Tool** | `Antigravity (Gemini 4 Hydrogen)` |
| **Related Requirement** | `R06, R08, R09, R10, R11, R13 (deleted), R14 (deleted), R15 (deleted), R21, R22` |

### Prompt

> You are updating the MakerLoan prototype inside `M2/prototype/` to match Iteration 2 of our SRS (`M2/SRS.md`). Do NOT build Feature F6 (Utilization & Asset Reporting) yet—another team member is implementing F6 next. Focus strictly on the deleted and modified requirements below, and log this session in `AI-USE.md` following the rules in `AGENTS.md`.
> 1. Remove Feature F5 (Safety Briefing & Eligibility Enforcement) — [deleted] R13, R14, R15
> 2. Update Check-In & Item Status Flow — [modified] R08 & [new] R22 (Feature F3)
> 3. Enforce Overdue Blocking Across Both Reservations and Check-Outs — [new] R21 (F2) & [modified] R09 (F3)
> 4. Verify Overdue Tracking & University SSO Login — [modified] R06, R10, R11
> 5. Verification & Logging

### Verification, Testing & Modifications

- Removed Feature F5 (`SafetyClearancePage.tsx`, `ROUTES.safety`, `SafetyClearance` types, `SEED_CLEARANCES`, `clearances` context state, and all safety clearance UI badges/checks in `LoginPage.tsx`, `CataloguePage.tsx`, `EquipmentCard.tsx`, `EquipmentDetailPage.tsx`, `CheckOutPanel.tsx`, and `StatusBadge.tsx`).
- Updated `CheckInPanel.tsx` to enforce `R22` unconditionally: `Good` sets item status to `Available`, while `Damaged` or `Missing Parts` automatically sets item status to `Undergoing-repairs` (removed the optional `sendToRepair` checkbox).
- Verified `validateBorrowEligibility()` in `eligibility.ts` enforces `R09` and `R21` overdue blocking across both `EquipmentDetailPage.tsx` (reservations) and `CheckOutPanel.tsx` (walk-in and reservation check-outs).
- Verified `npm.cmd run build` (`tsc -b && vite build`) and `npm.cmd run lint` (`oxlint`) in `M2/prototype/` both exited `0` with 0 warnings and 0 errors.

---
