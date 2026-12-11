import { useState } from 'react';
import { AlertBanner, PageHeader } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import { canAccessLoanDesk } from '../../utils/permissions';
import { CheckInPanel } from './CheckInPanel';
import { CheckOutPanel } from './CheckOutPanel';
import { RepairsPanel } from './RepairsPanel';

type Tab = 'check-out' | 'check-in' | 'repairs';

/**
 * OWNER: Kareem
 * FEATURE: F3 — Loan Desk Check-Out & Check-In (R07, R08, R09, R22)
 */
export function LoanDeskPage() {
  const { currentUser, reservations, loans, equipment } = useMakerLoan();
  const [tab, setTab] = useState<Tab>('check-out');
  const isDeskStaff = canAccessLoanDesk(currentUser);

  const tabs: { id: Tab; label: string }[] = [
    {
      id: 'check-out',
      label: `Check-out (${reservations.filter((r) => r.status === 'Active').length})`,
    },
    { id: 'check-in', label: `Check-in (${loans.filter((l) => l.status !== 'Returned').length})` },
    {
      id: 'repairs',
      label: `Repairs (${equipment.filter((e) => e.status === 'Undergoing-repairs').length})`,
    },
  ];

  return (
    <div className="stack-lg">
      <PageHeader
        title="Loan Desk"
        subtitle="Check equipment out and in, and track items under repair."
      />

      {!isDeskStaff ? (
        <AlertBanner variant="info" title="Desk staff only">
          The loan desk is for loan desk assistants and staff. Use the demo bar to switch to Tarek
          Mansour.
        </AlertBanner>
      ) : (
        <>
          <div className="tabs" role="tablist" aria-label="Loan desk sections">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`tab ${tab === t.id ? 'tab--active' : ''}`.trim()}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          {tab === 'check-out' && <CheckOutPanel />}
          {tab === 'check-in' && <CheckInPanel />}
          {tab === 'repairs' && <RepairsPanel />}
        </>
      )}
    </div>
  );
}
