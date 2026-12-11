import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, LogIn, ShieldCheck } from 'lucide-react';
import { ROUTES } from '../../app/routes';
import { AlertBanner, Button, Card, FormField, PageHeader, StatusBadge } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import { ROLE_LABELS, ROLE_MAX_LOAN_DAYS } from '../../types/domain';
import { getOverdueLoansForBorrower } from '../../utils/eligibility';

interface LoginLocationState {
  from?: string;
}

/**
 * OWNER: Youssef
 * FEATURE: F2 — University Identity Management SSO Authentication (R06)
 * Authenticates exclusively via simulated institutional SSO; zero local passwords are stored or collected.
 */
export function LoginPage() {
  const { users, currentUser, loans, clearances, simulatedNow, loginWithUniversityId, logout } =
    useMakerLoan();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as LoginLocationState | null)?.from ?? ROUTES.catalogue;

  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');

  const completeSsoLogin = (userId: string) => {
    loginWithUniversityId(userId);
    navigate(redirectTo, { replace: true });
  };

  const handleSsoSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = identifier.trim().toLowerCase();

    if (!normalized) {
      setError('Enter your University ID (e.g. STU-2024011) or university email.');
      return;
    }

    const matchedUser = users.find(
      (u) =>
        u.universityId.toLowerCase() === normalized || u.email.toLowerCase() === normalized,
    );

    if (!matchedUser) {
      setError('No matching institutional account found in the University Identity Directory.');
      return;
    }

    setError('');
    completeSsoLogin(matchedUser.id);
  };

  return (
    <div className="stack-lg" style={{ maxWidth: 760, marginInline: 'auto' }}>
      <PageHeader
        title="University Identity Management SSO"
        subtitle="Sign in exclusively with your institutional identity to place reservations and manage loans."
        badge={
          <span className="badge badge-checked-out">
            <ShieldCheck size={12} aria-hidden="true" />
            <span>SSO Only • No Local Passwords (R06)</span>
          </span>
        }
      />

      {currentUser && (
        <AlertBanner variant="success" title={`Signed in as ${currentUser.name}`}>
          <div className="row-between" style={{ marginTop: 'var(--space-1)' }}>
            <span>
              {currentUser.universityId} • {ROLE_LABELS[currentUser.role]} (max{' '}
              {ROLE_MAX_LOAN_DAYS[currentUser.role]} day loan period)
            </span>
            <Button variant="secondary" size="sm" onClick={logout}>
              Sign Out
            </Button>
          </div>
        </AlertBanner>
      )}

      <Card title="Institutional Single Sign-On">
        <form className="stack" onSubmit={handleSsoSubmit}>
          <AlertBanner variant="info">
            MakerLoan delegates authentication to the University Identity Management Service. Local
            passwords are never requested or stored (R06).
          </AlertBanner>

          <FormField
            label="University ID or Institutional Email"
            htmlFor="sso-identifier"
            hint="Example: STU-2024011 or maya.hassan@university.edu"
            error={error}
          >
            <input
              id="sso-identifier"
              type="text"
              className="input"
              placeholder="e.g. STU-2024011"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (error) setError('');
              }}
            />
          </FormField>

          <div className="row-wrap">
            <Button type="submit" variant="primary">
              <KeyRound size={16} aria-hidden="true" />
              <span>Continue with University SSO</span>
            </Button>
          </div>
        </form>
      </Card>

      <Card title="Quick Demo Directory (Simulated University Accounts)">
        <div className="stack-sm">
          {users.map((user) => {
            const overdueCount = getOverdueLoansForBorrower(loans, user.id, simulatedNow).length;
            const activeClearances = clearances.filter(
              (c) => c.borrowerId === user.id && c.status === 'Active',
            );
            const isActive = currentUser?.id === user.id;

            return (
              <div
                key={user.id}
                className="row-between"
                style={{
                  padding: 'var(--space-3)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  background: isActive ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                }}
              >
                <div className="stack-sm" style={{ gap: '0.2rem' }}>
                  <div className="row-wrap" style={{ gap: 'var(--space-2)' }}>
                    <strong>{user.name}</strong>
                    <span className="text-xs text-muted">({user.universityId})</span>
                    {isActive && <StatusBadge value="Active" />}
                    {overdueCount > 0 && <StatusBadge value="Overdue" />}
                  </div>
                  <div className="text-xs text-muted">
                    {user.email} • {ROLE_LABELS[user.role]} • Max loan:{' '}
                    {ROLE_MAX_LOAN_DAYS[user.role]} days
                  </div>
                  <div className="text-xs text-muted">
                    Safety clearances:{' '}
                    {activeClearances.length > 0
                      ? activeClearances.map((c) => c.category).join(', ')
                      : 'None'}
                  </div>
                </div>

                <Button
                  size="sm"
                  variant={isActive ? 'secondary' : 'primary'}
                  onClick={() => completeSsoLogin(user.id)}
                >
                  <LogIn size={14} aria-hidden="true" />
                  <span>{isActive ? 'Use Current Account' : 'Sign In via SSO'}</span>
                </Button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
