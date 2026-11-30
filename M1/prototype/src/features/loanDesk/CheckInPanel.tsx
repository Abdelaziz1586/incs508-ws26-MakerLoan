import { useState } from 'react';
import { AlertBanner, Button, Card, EmptyState, FormField, StatusBadge } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import type { PhysicalCondition } from '../../types/domain';
import { formatDateTime } from '../../utils/dates';

const CONDITIONS: PhysicalCondition[] = ['Good', 'Damaged', 'Missing Parts'];

export function CheckInPanel() {
  const { currentUser, users, equipment, loans, simulatedNow, setLoans, setEquipment } =
    useMakerLoan();

  const [loanId, setLoanId] = useState('');
  const [condition, setCondition] = useState<PhysicalCondition>('Good');
  const [notes, setNotes] = useState('');
  const [sendToRepair, setSendToRepair] = useState(true);
  const [success, setSuccess] = useState<string | null>(null);

  const openLoans = loans.filter((l) => l.status !== 'Returned');
  const loan = openLoans.find((l) => l.id === loanId);
  const item = loan ? equipment.find((e) => e.id === loan.equipmentId) : undefined;
  const borrower = loan ? users.find((u) => u.id === loan.borrowerId) : undefined;

  const needsNote = condition !== 'Good';
  const noteMissing = needsNote && notes.trim() === '';
  const canConfirm = Boolean(loan && item && !noteMissing);

  const handleConfirm = () => {
    if (!currentUser || !loan || !item || !canConfirm) return;
    const repair = needsNote && sendToRepair;
    const trimmed = notes.trim();
    setLoans((prev) =>
      prev.map((l) =>
        l.id === loan.id
          ? {
              ...l,
              status: 'Returned',
              returnedAt: simulatedNow,
              checkedInById: currentUser.id,
              returnCondition: condition,
              conditionNotes: trimmed === '' ? undefined : trimmed,
            }
          : l,
      ),
    );
    setEquipment((prev) =>
      prev.map((e) =>
        e.id === item.id
          ? { ...e, status: repair ? 'Undergoing-repairs' : 'Available', expectedReturnDate: undefined }
          : e,
      ),
    );
    setSuccess(
      `${item.name} checked in as ${condition}. ${repair ? 'Sent to repair.' : 'Now available.'}`,
    );
    setLoanId('');
    setCondition('Good');
    setNotes('');
    setSendToRepair(true);
  };

  return (
    <div className="stack">
      {success && (
        <AlertBanner variant="success" title="Checked in">
          {success}
        </AlertBanner>
      )}

      <Card title="Check in equipment">
        {openLoans.length === 0 ? (
          <EmptyState title="No open loans" description="Items that are checked out appear here." />
        ) : (
          <div className="stack">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Borrower</th>
                    <th>Due</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {openLoans.map((l) => {
                    const eq = equipment.find((e) => e.id === l.equipmentId);
                    const b = users.find((u) => u.id === l.borrowerId);
                    return (
                      <tr key={l.id}>
                        <td>
                          {eq?.name} <span className="text-muted">[{eq?.assetTag}]</span>
                        </td>
                        <td>
                          {b?.name} <span className="text-muted">({b?.universityId})</span>
                        </td>
                        <td>{formatDateTime(l.dueDate)}</td>
                        <td>
                          <StatusBadge value={l.status} />
                        </td>
                        <td>
                          <Button
                            size="sm"
                            variant={l.id === loanId ? 'primary' : 'secondary'}
                            onClick={() => setLoanId(l.id)}
                          >
                            {l.id === loanId ? 'Selected' : 'Select'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {loan && item && (
              <div className="stack">
                <p className="text-sm">
                  Returning <strong>{item.name}</strong> from <strong>{borrower?.name}</strong>.
                </p>
                <fieldset className="stack-sm">
                  <legend className="field-label">Condition</legend>
                  <div className="row-wrap">
                    {CONDITIONS.map((c) => (
                      <label key={c} className="row text-sm">
                        <input
                          type="radio"
                          name="return-condition"
                          value={c}
                          checked={condition === c}
                          onChange={() => setCondition(c)}
                        />
                        {c}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <FormField
                  label="Notes"
                  htmlFor="ci-notes"
                  hint={needsNote ? 'Required when the item is damaged or missing parts.' : 'Optional.'}
                  error={noteMissing ? 'Describe the damage or the missing parts.' : undefined}
                >
                  <textarea
                    id="ci-notes"
                    className="textarea"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </FormField>
                {needsNote && (
                  <label className="row text-sm">
                    <input
                      type="checkbox"
                      checked={sendToRepair}
                      onChange={(e) => setSendToRepair(e.target.checked)}
                    />
                    Send to repair
                  </label>
                )}
                <div>
                  <Button onClick={handleConfirm} disabled={!canConfirm}>
                    Check in
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
