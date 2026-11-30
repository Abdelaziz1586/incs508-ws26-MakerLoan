/**
 * OWNER: Kareem (F4 — R10 & R11)
 *
 * TODO (R10): Watch `simulatedNow` and `loans` from `useMakerLoan()`.
 * Automatically transition any `'Active'` loan past its `dueDate` to `'Overdue'`.
 *
 * TODO (R11): Generate deduplicated notifications using `dedupeKey`:
 * - 24 hours before `dueDate` (`type: 'reminder_24h'`)
 * - Every day after `dueDate` while not returned (`type: 'overdue_daily'`)
 */
export function useOverdueMonitor(): void {
  // Intentionally left as a clean hook stub for Kareem to implement.
}
