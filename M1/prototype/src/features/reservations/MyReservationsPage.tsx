import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarClock, KeyRound, XCircle } from 'lucide-react';
import { ROUTES } from '../../app/routes';
import {
  AlertBanner,
  Button,
  Card,
  EmptyState,
  PageHeader,
  StatusBadge,
} from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import { ROLE_LABELS, type Reservation } from '../../types/domain';
import { addHours, formatDateTime, hoursBetween } from '../../utils/dates';
import { getMaxLoanDaysForUser, getOverdueLoansForBorrower } from '../../utils/eligibility';

type ReservationTab = 'all' | 'active' | 'collected' | 'closed';

/**
 * OWNER: Youssef
 * FEATURE: F2 — Online Equipment Booking/Reservation (R04, R05)
 */
export function MyReservationsPage() {
  const location = useLocation();
  const {
    currentUser,
    equipment,
    reservations,
    loans,
    simulatedNow,
    setReservations,
    setEquipment,
  } = useMakerLoan();

  const [activeTab, setActiveTab] = useState<ReservationTab>('all');

  const userReservations = useMemo(() => {
    if (!currentUser) return [];
    return reservations
      .filter((r) => r.borrowerId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentUser, reservations]);

  const counts = useMemo(
    () => ({
      all: userReservations.length,
      active: userReservations.filter((r) => r.status === 'Active').length,
      collected: userReservations.filter((r) => r.status === 'Collected').length,
      closed: userReservations.filter(
        (r) => r.status === 'Cancelled' || r.status === 'Expired',
      ).length,
    }),
    [userReservations],
  );

  const visibleReservations = useMemo(() => {
    switch (activeTab) {
      case 'active':
        return userReservations.filter((r) => r.status === 'Active');
      case 'collected':
        return userReservations.filter((r) => r.status === 'Collected');
      case 'closed':
        return userReservations.filter(
          (r) => r.status === 'Cancelled' || r.status === 'Expired',
        );
      default:
        return userReservations;
    }
  }, [activeTab, userReservations]);

  const overdueLoans = currentUser
    ? getOverdueLoansForBorrower(loans, currentUser.id, simulatedNow)
    : [];

  const handleCancelReservation = (reservation: Reservation) => {
    const hasOtherActive = reservations.some(
      (r) =>
        r.id !== reservation.id &&
        r.equipmentId === reservation.equipmentId &&
        r.status === 'Active',
    );

    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservation.id
          ? {
              ...r,
              status: 'Cancelled',
              statusNote: `Cancelled by borrower on ${formatDateTime(simulatedNow)}.`,
            }
          : r,
      ),
    );

    if (!hasOtherActive) {
      setEquipment((prev) =>
        prev.map((eq) =>
          eq.id === reservation.equipmentId && eq.status === 'Reserved'
            ? { ...eq, status: 'Available' }
            : eq,
        ),
      );
    }
  };

  if (!currentUser) {
    return (
      <div className="stack-lg">
        <PageHeader
          title="My Reservations"
          subtitle="Sign in with University SSO to view and manage your equipment bookings."
        />
        <AlertBanner variant="warning" title="Authentication Required (R04, R06)">
          Only authenticated borrowers can view or place equipment reservations.
        </AlertBanner>
        <div>
          <Link to={ROUTES.login} state={{ from: location.pathname }}>
            <Button variant="primary">
              <KeyRound size={16} aria-hidden="true" />
              <span>Sign In with University SSO</span>
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <PageHeader
        title="My Reservations"
        subtitle={`${currentUser.name} (${ROLE_LABELS[currentUser.role]}) • Max loan duration: ${getMaxLoanDaysForUser(
          currentUser,
        )} day(s)`}
        actions={
          <Link to={ROUTES.catalogue}>
            <Button variant="primary" size="sm">
              Browse Catalogue
            </Button>
          </Link>
        }
      />

      {overdueLoans.length > 0 && (
        <AlertBanner variant="danger" title="Overdue Borrowing Restriction (R09)">
          You currently have {overdueLoans.length} overdue item(s). New reservations and check-outs
          are blocked until all overdue equipment is returned to the Loan Desk.
        </AlertBanner>
      )}

      <div className="tabs" role="tablist" aria-label="Filter reservations by status">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          className={`tab ${activeTab === 'all' ? 'tab--active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All ({counts.all})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'active'}
          className={`tab ${activeTab === 'active' ? 'tab--active' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          Active ({counts.active})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'collected'}
          className={`tab ${activeTab === 'collected' ? 'tab--active' : ''}`}
          onClick={() => setActiveTab('collected')}
        >
          Collected ({counts.collected})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'closed'}
          className={`tab ${activeTab === 'closed' ? 'tab--active' : ''}`}
          onClick={() => setActiveTab('closed')}
        >
          Cancelled / Expired ({counts.closed})
        </button>
      </div>

      {visibleReservations.length === 0 ? (
        <EmptyState
          title="No reservations in this view"
          description="Browse available MakerSpace equipment to schedule a pickup and return date."
          action={
            <Link to={ROUTES.catalogue}>
              <Button variant="secondary" size="sm">
                Go to Equipment Catalogue
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="stack">
          {visibleReservations.map((reservation) => {
            const item = equipment.find((e) => e.id === reservation.equipmentId);
            const expiryDeadlineIso = addHours(reservation.pickupDate, 24);
            const hoursRemaining = hoursBetween(simulatedNow, expiryDeadlineIso);

            return (
              <Card
                key={reservation.id}
                title={item ? item.name : reservation.equipmentId}
                headerAction={<StatusBadge value={reservation.status} />}
                footer={
                  <div className="row-between">
                    <span className="text-xs text-muted">
                      Reservation ID: <code>{reservation.id}</code> • Created{' '}
                      {formatDateTime(reservation.createdAt)}
                    </span>

                    <div className="row-wrap" style={{ gap: 'var(--space-2)' }}>
                      {item && (
                        <Link to={ROUTES.equipmentDetailPath(item.id)}>
                          <Button variant="secondary" size="sm">
                            View Item
                          </Button>
                        </Link>
                      )}
                      {reservation.status === 'Active' && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleCancelReservation(reservation)}
                        >
                          <XCircle size={14} aria-hidden="true" />
                          <span>Cancel Reservation</span>
                        </Button>
                      )}
                    </div>
                  </div>
                }
              >
                <div className="stack-sm text-sm">
                  {item && (
                    <div className="row-wrap" style={{ gap: 'var(--space-2)' }}>
                      <span className="text-muted">
                        {item.assetTag} • {item.category} • {item.location}
                      </span>
                      <StatusBadge value={item.takeHomePolicy} />
                    </div>
                  )}

                  <div className="grid-2">
                    <div>
                      <strong>Scheduled Pickup:</strong> {formatDateTime(reservation.pickupDate)}
                    </div>
                    <div>
                      <strong>Scheduled Return:</strong> {formatDateTime(reservation.returnDate)}
                    </div>
                  </div>

                  {reservation.status === 'Active' && (
                    <div
                      className="row text-xs"
                      style={{
                        gap: '0.35rem',
                        color:
                          hoursRemaining <= 6
                            ? 'var(--status-overdue-text)'
                            : 'var(--status-reserved-text)',
                        fontWeight: 500,
                      }}
                    >
                      <CalendarClock size={14} aria-hidden="true" />
                      <span>
                        Pickup hold expires {formatDateTime(expiryDeadlineIso)} (
                        {hoursRemaining > 0
                          ? `${hoursRemaining.toFixed(1)}h remaining`
                          : 'expiring now'}
                        ) — R05
                      </span>
                    </div>
                  )}

                  {reservation.statusNote && (
                    <p className="text-xs text-muted">{reservation.statusNote}</p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
