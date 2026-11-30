import { AlertBanner, Card, PageHeader } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';

/**
 * OWNER: Kareem
 * FEATURE: F3 — Loan Desk Check-Out & Check-In (R07, R08, R09, plus R13 check)
 */
export function LoanDeskPage() {
  const { currentUser, loans, reservations } = useMakerLoan();
  const isDeskStaff =
    currentUser?.role === 'student_assistant' || currentUser?.role === 'staff';

  return (
    <div className="stack-lg">
      <PageHeader
        title="Loan Desk Operations"
        subtitle="Process equipment check-out (reservation or walk-in) and check-in condition inspection."
      />

      {!isDeskStaff && (
        <AlertBanner variant="warning" title="Loan Desk Student Assistant / Staff View">
          Switch the top SSO Persona to <strong>Tarek Mansour (Loan Desk Student Assistant)</strong>{' '}
          to test desk permissions (R07, R08).
        </AlertBanner>
      )}

      <AlertBanner variant="info" title="Skeleton Page — Ready for Implementation (Kareem)">
        Loaded {reservations.filter((r) => r.status === 'Active').length} active reservation(s) and{' '}
        {loans.filter((l) => l.status !== 'Returned').length} active/overdue loan(s). Use shared{' '}
        <code>validateBorrowEligibility()</code> from <code>src/utils/eligibility.ts</code> for R09
        and R13.
      </AlertBanner>

      <div className="grid-2">
        <Card title="Check-Out Form TODO (R07, R09, R13)">
          <ul className="stack-sm text-sm">
            <li>Support linking an Active reservation OR walk-in borrower + available equipment.</li>
            <li>
              Validate eligibility using <code>validateBorrowEligibility()</code> and display
              overdue restriction (R09) or safety clearance warning (R13).
            </li>
            <li>
              Create new <code>Loan</code>, mark linked reservation <code>Collected</code>, and set
              equipment status to <code>Checked-out</code> with <code>expectedReturnDate</code>.
            </li>
          </ul>
        </Card>

        <Card title="Check-In Form TODO (R08)">
          <ul className="stack-sm text-sm">
            <li>Select an Active/Overdue loan to return.</li>
            <li>
              Include Physical Condition selector: <code>Good</code>, <code>Damaged</code>, or{' '}
              <code>Missing Parts</code>.
            </li>
            <li>
              Mark loan <code>Returned</code> and update equipment status to <code>Available</code>{' '}
              (with optional repair flag if damaged so R02 <code>Undergoing-repairs</code> is also
              reachable).
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
