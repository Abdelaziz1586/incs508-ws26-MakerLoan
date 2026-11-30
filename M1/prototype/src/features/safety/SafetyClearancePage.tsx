import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertBanner,
  Button,
  Card,
  EmptyState,
  FormField,
  Modal,
  PageHeader,
  StatusBadge,
} from '../../components/ui';
import { ROUTES } from '../../app/routes';
import { useMakerLoan } from '../../context/useMakerLoan';
import { nextId } from '../loanDesk/nextId';
import { ROLE_LABELS, SAFETY_RESTRICTED_CATEGORIES } from '../../types/domain';
import type { EquipmentCategory, User } from '../../types/domain';

interface PendingAction {
  user: User;
  category: EquipmentCategory;
  kind: 'grant' | 'revoke';
}

/**
 * OWNER: Kareem
 * FEATURE: F5 — Safety Briefing & Eligibility Enforcement (R13, R14, R15)
 */
export function SafetyClearancePage() {
  const { currentUser, users, clearances, simulatedNow, setClearances } = useMakerLoan();
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [note, setNote] = useState('');

  const subtitle = 'Safety briefing status for restricted equipment categories.';

  if (!currentUser) {
    return (
      <div className="stack-lg">
        <PageHeader title="Safety Clearances" subtitle={subtitle} />
        <EmptyState
          title="Sign in to see clearances"
          description="Clearances are linked to your university account."
          action={<Link to={ROUTES.login} className="btn btn-primary btn-md">Sign in</Link>}
        />
      </div>
    );
  }

  const canEdit = currentUser.role === 'safety_officer' || currentUser.role === 'staff';
  const recordFor = (borrowerId: string, category: EquipmentCategory) =>
    clearances.find((c) => c.borrowerId === borrowerId && c.category === category);

  const closeModal = () => {
    setPending(null);
    setNote('');
  };

  const confirm = () => {
    if (!pending) return;
    const { user, category, kind } = pending;
    const trimmed = note.trim();
    setClearances((prev) => {
      const existing = prev.find((c) => c.borrowerId === user.id && c.category === category);
      if (kind === 'revoke') {
        if (!existing) return prev;
        return prev.map((c) =>
          c.id === existing.id ? { ...c, status: 'Revoked', updatedAt: simulatedNow } : c,
        );
      }
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                status: 'Active',
                grantedById: currentUser.id,
                updatedAt: simulatedNow,
                notes: trimmed === '' ? undefined : trimmed,
              }
            : c,
        );
      }
      return [
        ...prev,
        {
          id: nextId(
            'clr',
            prev.map((c) => c.id),
          ),
          borrowerId: user.id,
          category,
          status: 'Active',
          grantedById: currentUser.id,
          updatedAt: simulatedNow,
          notes: trimmed === '' ? undefined : trimmed,
        },
      ];
    });
    closeModal();
  };

  if (!canEdit) {
    return (
      <div className="stack-lg">
        <PageHeader title="Safety Clearances" subtitle={subtitle} />
        <AlertBanner variant="info" title="View only">
          Only safety officers and staff can change clearances. Use the demo bar to switch to Eng.
          Rami Saleh.
        </AlertBanner>
        <Card title="Your clearances">
          <ul className="stack">
            {SAFETY_RESTRICTED_CATEGORIES.map((category) => {
              const record = recordFor(currentUser.id, category);
              return (
                <li key={category} className="row-between">
                  <span>{category}</span>
                  {record ? (
                    <StatusBadge value={record.status} />
                  ) : (
                    <span className="text-muted text-sm">Not cleared</span>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    );
  }

  const borrowers = users.filter((u) => u.role !== 'safety_officer');

  return (
    <div className="stack-lg">
      <PageHeader title="Safety Clearances" subtitle={subtitle} />

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Borrower</th>
              {SAFETY_RESTRICTED_CATEGORIES.map((category) => (
                <th key={category}>{category}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {borrowers.map((u) => (
              <tr key={u.id}>
                <td>
                  {u.name}
                  <div className="text-xs text-muted">
                    {u.universityId} · {ROLE_LABELS[u.role]}
                  </div>
                </td>
                {SAFETY_RESTRICTED_CATEGORIES.map((category) => {
                  const record = recordFor(u.id, category);
                  const active = record?.status === 'Active';
                  return (
                    <td key={category}>
                      <div className="row-wrap">
                        {record ? (
                          <StatusBadge value={record.status} />
                        ) : (
                          <span className="text-muted text-sm">Not cleared</span>
                        )}
                        <Button
                          size="sm"
                          variant={active ? 'danger' : 'secondary'}
                          onClick={() => setPending({ user: u, category, kind: active ? 'revoke' : 'grant' })}
                        >
                          {active ? 'Revoke' : 'Grant'}
                        </Button>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-muted">
        Changes apply immediately to reservations and desk check-outs.
      </p>

      <Modal
        open={pending !== null}
        title={
          pending
            ? `${pending.kind === 'grant' ? 'Grant' : 'Revoke'} clearance: ${pending.category}`
            : ''
        }
        onClose={closeModal}
        footer={
          <>
            <Button variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
            <Button variant={pending?.kind === 'revoke' ? 'danger' : 'primary'} onClick={confirm}>
              {pending?.kind === 'revoke' ? 'Revoke clearance' : 'Grant clearance'}
            </Button>
          </>
        }
      >
        {pending?.kind === 'grant' ? (
          <FormField label={`Note for ${pending.user.name} (optional)`} htmlFor="clr-note">
            <textarea
              id="clr-note"
              className="textarea"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </FormField>
        ) : (
          <p>
            Revoke {pending?.category} clearance for <strong>{pending?.user.name}</strong>? They
            will be blocked from reserving or checking out these items.
          </p>
        )}
      </Modal>
    </div>
  );
}
