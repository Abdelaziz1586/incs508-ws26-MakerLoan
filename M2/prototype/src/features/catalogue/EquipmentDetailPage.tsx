import { useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck,
  CalendarClock,
  KeyRound,
  Landmark,
  MapPin,
  Pencil,
} from 'lucide-react';
import { ROUTES } from '../../app/routes';
import {
  AlertBanner,
  Button,
  Card,
  EmptyState,
  FormField,
  PageHeader,
  StatusBadge,
} from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import { ROLE_LABELS } from '../../types/domain';
import {
  addHours,
  daysBetween,
  formatDateTime,
  toDateTimeLocalValue,
} from '../../utils/dates';
import {
  getMaxLoanDaysForUser,
  validateBorrowEligibility,
} from '../../utils/eligibility';
import { canAccessReportsAndFinance } from '../../utils/permissions';
import { FinanceAssetIdModal } from '../reports/FinanceAssetIdModal';

/**
 * OWNER: Youssef
 * FEATURES: F1 (R02), F2 (R04, R06, R21), F3 enforcement consumer (R09)
 */
export function EquipmentDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    equipment,
    reservations,
    loans,
    currentUser,
    simulatedNow,
    setReservations,
    setEquipment,
  } = useMakerLoan();

  const item = equipment.find((e) => e.id === id);

  const [pickupInput, setPickupInput] = useState(() => toDateTimeLocalValue(simulatedNow));
  const [returnInput, setReturnInput] = useState(() =>
    toDateTimeLocalValue(addHours(simulatedNow, 24)),
  );
  const [createdReservationId, setCreatedReservationId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [editingAssetId, setEditingAssetId] = useState(false);
  const [assetUpdateNotice, setAssetUpdateNotice] = useState<string | null>(null);

  const canEditFinanceAssetId = canAccessReportsAndFinance(currentUser);

  const activeReservationForItem = useMemo(
    () =>
      item
        ? reservations.find((r) => r.equipmentId === item.id && r.status === 'Active')
        : undefined,
    [item, reservations],
  );

  if (!item) {
    return (
      <EmptyState
        title="Equipment item not found"
        description="The requested item does not exist in the MakerSpace catalogue."
        action={
          <Link to={ROUTES.catalogue}>
            <Button variant="primary">Back to Catalogue</Button>
          </Link>
        }
      />
    );
  }

  const parsedPickup = pickupInput ? new Date(pickupInput) : null;
  const parsedReturn = returnInput ? new Date(returnInput) : null;
  const pickupValid = Boolean(parsedPickup && !Number.isNaN(parsedPickup.getTime()));
  const returnValid = Boolean(parsedReturn && !Number.isNaN(parsedReturn.getTime()));
  const pickupIso = pickupValid && parsedPickup ? parsedPickup.toISOString() : undefined;
  const returnIso = returnValid && parsedReturn ? parsedReturn.toISOString() : undefined;

  const baseEligibility = currentUser
    ? validateBorrowEligibility({
        borrower: currentUser,
        equipment: item,
        loans,
        nowIso: simulatedNow,
      })
    : null;

  const fullEligibility = currentUser
    ? validateBorrowEligibility({
        borrower: currentUser,
        equipment: item,
        loans,
        nowIso: simulatedNow,
        pickupIso,
        returnIso,
      })
    : null;

  const dateValidationErrors: string[] = [];
  if (currentUser) {
    if (!pickupValid || !returnValid) {
      dateValidationErrors.push('Please select both a valid pickup and return date/time.');
    } else if (pickupIso && returnIso) {
      const nowMs = new Date(simulatedNow).getTime();
      const pickupMs = new Date(pickupIso).getTime();
      if (pickupMs < nowMs - 5 * 60 * 1000) {
        dateValidationErrors.push('Pickup date/time cannot be earlier than the current time.');
      }
    }
  }

  const requestedDays =
    pickupIso && returnIso ? daysBetween(pickupIso, returnIso) : null;
  const maxLoanDays = currentUser ? getMaxLoanDaysForUser(currentUser) : 0;

  const canReserve =
    Boolean(currentUser) &&
    item.status === 'Available' &&
    Boolean(fullEligibility?.eligible) &&
    dateValidationErrors.length === 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    if (!currentUser) {
      navigate(ROUTES.login, { state: { from: location.pathname } });
      return;
    }

    const alreadyReserved = reservations.some(
      (r) => r.equipmentId === item.id && r.status === 'Active',
    );

    if (!canReserve || !pickupIso || !returnIso || alreadyReserved) {
      setSubmitError('Resolve the eligibility or schedule errors above before confirming.');
      return;
    }

    const maxNum = reservations.reduce((max, r) => {
      const n = Number(r.id.replace(/\D/g, ''));
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);
    const newId = `res-${maxNum + 1}`;
    setReservations((prev) => [
      {
        id: newId,
        equipmentId: item.id,
        borrowerId: currentUser.id,
        pickupDate: pickupIso,
        returnDate: returnIso,
        status: 'Active',
        createdAt: simulatedNow,
        statusNote: 'Awaiting pickup at Loan Desk (expires 24h after scheduled pickup).',
      },
      ...prev,
    ]);

    setEquipment((prev) =>
      prev.map((eq) =>
        eq.id === item.id
          ? { ...eq, status: 'Reserved', expectedReturnDate: undefined }
          : eq,
      ),
    );

    setCreatedReservationId(newId);
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title={item.name}
        subtitle={`${item.assetTag} • ${item.category}`}
        badge={<StatusBadge value={item.status} />}
        actions={
          <Link to={ROUTES.catalogue}>
            <Button variant="secondary" size="sm">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to Catalogue</span>
            </Button>
          </Link>
        }
      />

      {assetUpdateNotice && (
        <AlertBanner variant="success" title="Finance Asset ID Updated">
          {assetUpdateNotice}
        </AlertBanner>
      )}

      {createdReservationId && (
        <AlertBanner variant="success" title="Reservation Confirmed">
          <div className="row-between" style={{ marginTop: 'var(--space-1)' }}>
            <span>
              Reserved <strong>{item.name}</strong> ({createdReservationId}). Remember to pick it
              up within 24 hours of your scheduled pickup time (R05).
            </span>
            <Link to={ROUTES.reservations}>
              <Button size="sm" variant="primary">
                View My Reservations
              </Button>
            </Link>
          </div>
        </AlertBanner>
      )}

      <div className="grid-2">
        <Card title="Equipment Specifications & Live Status">
          <div className="stack">
            <p className="text-sm">{item.description}</p>

            <div className="row-wrap">
              <StatusBadge value={item.status} />
              <StatusBadge value={item.takeHomePolicy} />
            </div>

            <div className="stack-sm text-sm">
              <div className="row" style={{ gap: 'var(--space-2)' }}>
                <MapPin size={16} aria-hidden="true" className="text-muted" />
                <span>
                  <strong>Location:</strong> {item.location}
                </span>
              </div>

              <div className="row-between">
                <div className="row" style={{ gap: 'var(--space-2)' }}>
                  <Landmark size={16} aria-hidden="true" className="text-muted" />
                  <span>
                    <strong>Finance Asset ID:</strong> <code>{item.financeAssetId}</code>
                  </span>
                </div>
                {canEditFinanceAssetId && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setAssetUpdateNotice(null);
                      setEditingAssetId(true);
                    }}
                  >
                    <Pencil size={13} aria-hidden="true" />
                    <span>Edit Asset ID</span>
                  </Button>
                )}
              </div>

              {item.status === 'Checked-out' && item.expectedReturnDate && (
                <div
                  className="row"
                  style={{ gap: 'var(--space-2)', color: 'var(--status-checked-out-text)' }}
                >
                  <CalendarClock size={16} aria-hidden="true" />
                  <span>
                    <strong>Expected Return Date:</strong>{' '}
                    {formatDateTime(item.expectedReturnDate)}
                  </span>
                </div>
              )}
            </div>

            {item.takeHomePolicy === 'Maker-Space Only' && (
              <AlertBanner variant="warning">
                <strong>Maker-Space Only:</strong> This item must remain inside the MakerSpace and
                cannot leave the facility.
              </AlertBanner>
            )}
          </div>
        </Card>

        <Card title="Reserve Equipment (R04)">
          {!currentUser ? (
            <div className="stack">
              <AlertBanner variant="info" title="University SSO Authentication Required">
                Only authenticated borrowers can submit a reservation request (R04, R06). You can
                still view live availability without signing in.
              </AlertBanner>
              <Button
                variant="primary"
                onClick={() => navigate(ROUTES.login, { state: { from: location.pathname } })}
              >
                <KeyRound size={16} aria-hidden="true" />
                <span>Sign In with University SSO</span>
              </Button>
            </div>
          ) : (
            <form className="stack" onSubmit={handleSubmit}>
              <div className="text-sm text-muted">
                Booking as <strong>{currentUser.name}</strong> ({ROLE_LABELS[currentUser.role]}) •
                Max loan period: <strong>{maxLoanDays} day(s)</strong>
              </div>

              {item.status !== 'Available' && (
                <AlertBanner variant="warning" title={`Currently ${item.status}`}>
                  {item.status === 'Reserved' && activeReservationForItem ? (
                    activeReservationForItem.borrowerId === currentUser.id ? (
                      <>
                        You already have an active reservation for this item.{' '}
                        <Link
                          to={ROUTES.reservations}
                          style={{ textDecoration: 'underline', fontWeight: 600 }}
                        >
                          Manage in My Reservations
                        </Link>
                      </>
                    ) : (
                      'This item is already reserved by another borrower.'
                    )
                  ) : item.status === 'Checked-out' ? (
                    `This item is currently checked out${
                      item.expectedReturnDate
                        ? ` until ${formatDateTime(item.expectedReturnDate)}`
                        : ''
                    }.`
                  ) : (
                    'This item is undergoing repairs and cannot be reserved right now.'
                  )}
                </AlertBanner>
              )}

              {baseEligibility && !baseEligibility.eligible && (
                <div className="stack-sm">
                  {baseEligibility.reasons.map((reason) => (
                    <AlertBanner key={reason} variant="danger" title="Booking Blocked">
                      {reason}
                    </AlertBanner>
                  ))}
                </div>
              )}

              <FormField
                label="Scheduled Pickup Date & Time"
                htmlFor="res-pickup"
                hint="Uncollected reservations automatically cancel after 24 hours (R05)."
              >
                <input
                  id="res-pickup"
                  type="datetime-local"
                  className="input"
                  value={pickupInput}
                  onChange={(e) => {
                    setPickupInput(e.target.value);
                    setSubmitError(null);
                  }}
                />
              </FormField>

              <FormField
                label="Scheduled Return Date & Time"
                htmlFor="res-return"
                hint={
                  requestedDays !== null && requestedDays > 0
                    ? `Selected duration: ${requestedDays.toFixed(1)} day(s) (limit: ${maxLoanDays} days)`
                    : `Must be within ${maxLoanDays} day(s) for your role.`
                }
              >
                <input
                  id="res-return"
                  type="datetime-local"
                  className="input"
                  value={returnInput}
                  onChange={(e) => {
                    setReturnInput(e.target.value);
                    setSubmitError(null);
                  }}
                />
              </FormField>

              {dateValidationErrors.map((err) => (
                <AlertBanner key={err} variant="warning">
                  <div className="row-between">
                    <span>{err}</span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setPickupInput(toDateTimeLocalValue(simulatedNow));
                        setReturnInput(toDateTimeLocalValue(addHours(simulatedNow, 24)));
                        setSubmitError(null);
                      }}
                    >
                      Sync to Current Time
                    </Button>
                  </div>
                </AlertBanner>
              ))}

              {fullEligibility &&
                fullEligibility.reasons
                  .filter((r) => !baseEligibility?.reasons.includes(r))
                  .map((reason) => (
                    <AlertBanner key={reason} variant="warning">
                      {reason}
                    </AlertBanner>
                  ))}

              {submitError && <AlertBanner variant="danger">{submitError}</AlertBanner>}

              <Button type="submit" variant="primary" disabled={!canReserve}>
                <CalendarCheck size={16} aria-hidden="true" />
                <span>Confirm Reservation</span>
              </Button>
            </form>
          )}
        </Card>
      </div>
      <FinanceAssetIdModal
        key={editingAssetId ? `${item.id}-${item.financeAssetId}` : 'closed'}
        item={editingAssetId ? item : null}
        onClose={() => setEditingAssetId(false)}
        onSaved={(_, newId) => {
          setAssetUpdateNotice(
            `Mapped ${item.name} (${item.assetTag}) to official Finance Asset ID ${newId}.`,
          );
        }}
      />
    </div>
  );
}
