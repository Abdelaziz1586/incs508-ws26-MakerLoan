import { AlertBanner, Card, PageHeader } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import { SAFETY_RESTRICTED_CATEGORIES } from '../../types/domain';

/**
 * OWNER: Kareem
 * FEATURE: F5 — Safety Briefing & Eligibility Enforcement (R13, R14, R15)
 */
export function SafetyClearancePage() {
  const { currentUser, clearances } = useMakerLoan();
  const isOfficer =
    currentUser?.role === 'safety_officer' || currentUser?.role === 'staff';

  return (
    <div className="stack-lg">
      <PageHeader
        title="Safety Briefing Clearances"
        subtitle="Manage borrower safety eligibility for safety-restricted equipment categories."
      />

      {!isOfficer && (
        <AlertBanner variant="warning" title="Safety Officer / Authorized Staff View">
          Switch the top SSO Persona to <strong>Eng. Rami Saleh (Safety Officer / Staff)</strong> to
          test recording or revoking clearances (R14).
        </AlertBanner>
      )}

      <AlertBanner variant="info" title="Skeleton Page — Ready for Implementation (Kareem)">
        Loaded {clearances.length} clearance record(s) covering restricted categories:{' '}
        <code>{SAFETY_RESTRICTED_CATEGORIES.join(', ')}</code>.
      </AlertBanner>

      <Card title="TODO Checklist (R13, R14)">
        <ul className="stack-sm text-sm">
          <li>
            Display borrower directory / profile matrix across safety-restricted categories (
            <code>Power Tools</code>, <code>Laser &amp; Fabrication</code>).
          </li>
          <li>Allow authorized staff / safety officers to record (grant) or revoke clearance (R14).</li>
          <li>
            Updates to <code>clearances</code> immediately enforce R13 in both Reservations
            (Youssef) and Loan Desk Check-Out (Kareem) via <code>validateBorrowEligibility()</code>.
          </li>
        </ul>
      </Card>
    </div>
  );
}
