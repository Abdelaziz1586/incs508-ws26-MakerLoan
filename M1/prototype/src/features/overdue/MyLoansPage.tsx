import { AlertBanner, Card, PageHeader } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';

/**
 * OWNER: Kareem
 * FEATURE: F4 — Automated Overdue Tracking (R10, R12)
 */
export function MyLoansPage() {
  const { currentUser, loans } = useMakerLoan();
  const userLoans = currentUser ? loans.filter((l) => l.borrowerId === currentUser.id) : [];

  return (
    <div className="stack-lg">
      <PageHeader
        title="My Loans"
        subtitle="View active borrowed items, return deadlines, and automatic overdue status."
      />

      <AlertBanner variant="info" title="Skeleton Page — Ready for Implementation (Kareem)">
        Currently {userLoans.length} loan(s) for {currentUser ? currentUser.name : 'guest'}.
        Implement active/overdue/returned loan table here and automatic overdue status transition in{' '}
        <code>useOverdueMonitor.ts</code> (R10).
      </AlertBanner>

      <Card title="TODO Checklist (R10, R12)">
        <ul className="stack-sm text-sm">
          <li>Display borrower&apos;s loans with due dates and <code>StatusBadge</code> (Active / Overdue / Returned).</li>
          <li>
            Implement <code>useOverdueMonitor.ts</code> to flip <code>Active</code> loans past{' '}
            <code>dueDate</code> to <code>Overdue</code> (test via Sim Clock +24h).
          </li>
          <li>Show clear warning banner if borrower currently has overdue items blocking R09.</li>
        </ul>
      </Card>
    </div>
  );
}
