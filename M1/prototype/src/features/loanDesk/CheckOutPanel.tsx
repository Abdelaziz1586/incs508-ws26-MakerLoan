import { useState } from 'react';
import { AlertBanner, Button, Card, EmptyState, FormField } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import { ROLE_LABELS, ROLE_MAX_LOAN_DAYS } from '../../types/domain';
import type { Loan } from '../../types/domain';
import { addDays, formatDateTime, toDateTimeLocalValue } from '../../utils/dates';
import { validateBorrowEligibility } from '../../utils/eligibility';
import { nextId } from './nextId';

type Mode = 'reservation' | 'walk-in';

export function CheckOutPanel() {
  const {
    currentUser,
    users,
    equipment,
    reservations,
    loans,
    clearances,
    simulatedNow,
    setLoans,
    setReservations,
    setEquipment,
  } = useMakerLoan();

  const [mode, setMode] = useState<Mode>('reservation');
  const [reservationId, setReservationId] = useState('');
  const [borrowerId, setBorrowerId] = useState('');
  const [equipmentId, setEquipmentId] = useState('');
  const [dueOverride, setDueOverride] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const activeReservations = reservations.filter((r) => r.status === 'Active');
  const availableItems = equipment.filter((e) => e.status === 'Available');

  const reservation =
    mode === 'reservation' ? reservations.find((r) => r.id === reservationId) : undefined;
  const borrower = users.find((u) => u.id === (reservation ? reservation.borrowerId : borrowerId));
  const item = equipment.find((e) => e.id === (reservation ? reservation.equipmentId : equipmentId));

  const defaultDueLocal = borrower
    ? toDateTimeLocalValue(addDays(simulatedNow, ROLE_MAX_LOAN_DAYS[borrower.role]))
    : '';
  const dueLocal = dueOverride ?? defaultDueLocal;
  const walkInDueIso = dueLocal ? new Date(dueLocal).toISOString() : '';
  const dueIso = reservation ? reservation.returnDate : walkInDueIso;

  const complete = Boolean(borrower && item && dueIso);
  const eligibility =
    borrower && item && dueIso
      ? validateBorrowEligibility({
          borrower,
          equipment: item,
          loans,
          clearances,
          nowIso: simulatedNow,
          pickupIso: reservation ? reservation.pickupDate : simulatedNow,
          returnIso: dueIso,
        })
      : null;
  const canConfirm = complete && eligibility?.eligible === true;

  const resetForm = () => {
    setReservationId('');
    setBorrowerId('');
    setEquipmentId('');
    setDueOverride(null);
  };

  const changeMode = (next: Mode) => {
    setMode(next);
    resetForm();
    setSuccess(null);
  };

  const handleConfirm = () => {
    if (!currentUser || !borrower || !item || !canConfirm) return;
    const newLoan: Loan = {
      id: nextId(
        'loan',
        loans.map((l) => l.id),
      ),
      equipmentId: item.id,
      borrowerId: borrower.id,
      reservationId: reservation?.id,
      checkoutType: reservation ? 'reservation' : 'walk-in',
      checkedOutById: currentUser.id,
      checkedOutAt: simulatedNow,
      dueDate: dueIso,
      status: 'Active',
    };
    setLoans((prev) => [newLoan, ...prev]);
    if (reservation) {
      setReservations((prev) =>
        prev.map((r) =>
          r.id === reservation.id
            ? { ...r, status: 'Collected', statusNote: 'Collected at Loan Desk.' }
            : r,
        ),
      );
    }
    setEquipment((prev) =>
      prev.map((e) =>
        e.id === item.id ? { ...e, status: 'Checked-out', expectedReturnDate: dueIso } : e,
      ),
    );
    setSuccess(`${item.name} checked out to ${borrower.name}. Due ${formatDateTime(dueIso)}.`);
    resetForm();
  };

  return (
    <div className="stack">
      {success && (
        <AlertBanner variant="success" title="Checked out">
          {success}
        </AlertBanner>
      )}

      <Card title="Check out equipment">
        <div className="stack">
          <div className="tabs" role="tablist" aria-label="Check-out type">
            {(['reservation', 'walk-in'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                className={`tab ${mode === m ? 'tab--active' : ''}`.trim()}
                onClick={() => changeMode(m)}
              >
                {m === 'reservation' ? 'From reservation' : 'Walk-in'}
              </button>
            ))}
          </div>

          {mode === 'reservation' ? (
            activeReservations.length === 0 ? (
              <EmptyState
                title="No active reservations"
                description="Reservations waiting for pickup appear here."
              />
            ) : (
              <FormField label="Reservation" htmlFor="co-reservation">
                <select
                  id="co-reservation"
                  className="select"
                  value={reservationId}
                  onChange={(e) => setReservationId(e.target.value)}
                >
                  <option value="">Select a reservation</option>
                  {activeReservations.map((r) => {
                    const b = users.find((u) => u.id === r.borrowerId);
                    const eq = equipment.find((e) => e.id === r.equipmentId);
                    return (
                      <option key={r.id} value={r.id}>
                        {b?.name} ({b?.universityId}) — {eq?.name} [{eq?.assetTag}] — pickup{' '}
                        {formatDateTime(r.pickupDate)}, return {formatDateTime(r.returnDate)}
                      </option>
                    );
                  })}
                </select>
              </FormField>
            )
          ) : (
            <div className="grid-2">
              <FormField label="Borrower" htmlFor="co-borrower">
                <select
                  id="co-borrower"
                  className="select"
                  value={borrowerId}
                  onChange={(e) => {
                    setBorrowerId(e.target.value);
                    setDueOverride(null);
                  }}
                >
                  <option value="">Select a borrower</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.universityId}) — {ROLE_LABELS[u.role]}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Equipment" htmlFor="co-equipment">
                <select
                  id="co-equipment"
                  className="select"
                  value={equipmentId}
                  onChange={(e) => setEquipmentId(e.target.value)}
                >
                  <option value="">Select available equipment</option>
                  {availableItems.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} [{e.assetTag}] — {e.category}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField
                label="Due date and time"
                htmlFor="co-due"
                hint={
                  borrower
                    ? `Default is the ${ROLE_MAX_LOAN_DAYS[borrower.role]}-day limit for this role.`
                    : 'Select a borrower to see the default.'
                }
              >
                <input
                  id="co-due"
                  type="datetime-local"
                  className="input"
                  value={dueLocal}
                  onChange={(e) => setDueOverride(e.target.value)}
                />
              </FormField>
            </div>
          )}

          {borrower && item && (
            <div className="grid-2 text-sm">
              <div className="stack-sm">
                <strong>Borrower</strong>
                <span>{borrower.name}</span>
                <span className="text-muted">
                  {borrower.universityId} · {ROLE_LABELS[borrower.role]}
                </span>
              </div>
              <div className="stack-sm">
                <strong>Equipment</strong>
                <span>
                  {item.name} [{item.assetTag}]
                </span>
                <span className="text-muted">
                  {item.category} · {item.location}
                </span>
                {dueIso && <span className="text-muted">Due {formatDateTime(dueIso)}</span>}
              </div>
            </div>
          )}

          {item?.takeHomePolicy === 'Maker-Space Only' && (
            <AlertBanner variant="info">Maker-Space Only: must stay inside the makerspace.</AlertBanner>
          )}

          {eligibility && !eligibility.eligible && (
            <AlertBanner variant="danger" title="Check-out blocked">
              <ul className="stack-sm">
                {eligibility.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </AlertBanner>
          )}

          <div>
            <Button onClick={handleConfirm} disabled={!canConfirm}>
              Check out
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
