import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertBanner, Card, EmptyState, PageHeader, StatusBadge } from '../../components/ui';
import { ROUTES } from '../../app/routes';
import { useMakerLoan } from '../../context/useMakerLoan';
import { formatDateTime, hoursBetween } from '../../utils/dates';
import { getOverdueLoansForBorrower } from '../../utils/eligibility';

type Tab = 'current' | 'history';

function describeTimeLeft(hoursLeft: number): string {
  if (hoursLeft >= 0) {
    if (hoursLeft < 24) return `${Math.floor(hoursLeft)}h left`;
    const days = Math.floor(hoursLeft / 24);
    return `${days}d ${Math.floor(hoursLeft - days * 24)}h left`;
  }
  const over = -hoursLeft;
  if (over < 24) return `Overdue by ${Math.max(1, Math.floor(over))}h`;
  const days = Math.floor(over / 24);
  return `Overdue by ${days} day${days === 1 ? '' : 's'}`;
}

/**
 * OWNER: Kareem
 * FEATURE: F4 — Automated Overdue Tracking (R10, R12)
 */
export function MyLoansPage() {
  const { currentUser, loans, equipment, simulatedNow } = useMakerLoan();
  const [tab, setTab] = useState<Tab>('current');

  if (!currentUser) {
    return (
      <div className="stack-lg">
        <PageHeader title="My Loans" subtitle="Your borrowed items and return deadlines." />
        <EmptyState
          title="Sign in to see your loans"
          description="Your loans are linked to your university account."
          action={<Link to={ROUTES.login} className="btn btn-primary btn-md">Sign in</Link>}
        />
      </div>
    );
  }

  const mine = loans.filter((l) => l.borrowerId === currentUser.id);
  const current = mine.filter((l) => l.status !== 'Returned');
  const history = mine.filter((l) => l.status === 'Returned');
  const overdue = getOverdueLoansForBorrower(loans, currentUser.id, simulatedNow);
  const itemFor = (equipmentId: string) => equipment.find((e) => e.id === equipmentId);

  return (
    <div className="stack-lg">
      <PageHeader
        title="My Loans"
        subtitle="Your borrowed items, return deadlines and past loans."
      />

      {overdue.length > 0 && (
        <AlertBanner variant="danger" title="You have overdue items">
          <div className="stack-sm">
            <span>You cannot reserve or check out anything until these are returned:</span>
            <ul>
              {overdue.map((l) => {
                const item = itemFor(l.equipmentId);
                return (
                  <li key={l.id}>
                    {item?.name} ({item?.assetTag})
                  </li>
                );
              })}
            </ul>
          </div>
        </AlertBanner>
      )}

      <div className="tabs" role="tablist" aria-label="Loan lists">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'current'}
          className={`tab ${tab === 'current' ? 'tab--active' : ''}`.trim()}
          onClick={() => setTab('current')}
        >
          Current ({current.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'history'}
          className={`tab ${tab === 'history' ? 'tab--active' : ''}`.trim()}
          onClick={() => setTab('history')}
        >
          History ({history.length})
        </button>
      </div>

      {tab === 'current' ? (
        current.length === 0 ? (
          <EmptyState title="No current loans" description="Items you borrow appear here." />
        ) : (
          <Card>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Checked out</th>
                    <th>Due</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {current.map((l) => {
                    const item = itemFor(l.equipmentId);
                    return (
                      <tr key={l.id}>
                        <td>
                          {item?.name} <span className="text-muted">[{item?.assetTag}]</span>
                        </td>
                        <td>{formatDateTime(l.checkedOutAt)}</td>
                        <td>{formatDateTime(l.dueDate)}</td>
                        <td>{describeTimeLeft(hoursBetween(simulatedNow, l.dueDate))}</td>
                        <td>
                          <StatusBadge value={l.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )
      ) : history.length === 0 ? (
        <EmptyState title="No past loans" description="Returned items appear here." />
      ) : (
        <Card>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Returned</th>
                  <th>Condition</th>
                </tr>
              </thead>
              <tbody>
                {history.map((l) => {
                  const item = itemFor(l.equipmentId);
                  return (
                    <tr key={l.id}>
                      <td>
                        {item?.name} <span className="text-muted">[{item?.assetTag}]</span>
                      </td>
                      <td>{l.returnedAt ? formatDateTime(l.returnedAt) : '—'}</td>
                      <td>{l.returnCondition ? <StatusBadge value={l.returnCondition} /> : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
