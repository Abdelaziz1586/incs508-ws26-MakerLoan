import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { KeyRound, ShieldAlert } from 'lucide-react';
import { ROUTES } from '../../app/routes';
import { AlertBanner, Button, EmptyState, PageHeader } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import { ROLE_LABELS } from '../../types/domain';
import { canAccessReportsAndFinance } from '../../utils/permissions';

interface ReportsAccessGuardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * SRS R20: Blocks direct route access to Manager Dashboard, Utilization Reports,
 * and Finance Asset ID editing for anyone outside Makerspace Manager or Finance Staff.
 */
export function ReportsAccessGuard({ title, subtitle, children }: ReportsAccessGuardProps) {
  const { currentUser } = useMakerLoan();
  const location = useLocation();

  if (canAccessReportsAndFinance(currentUser)) {
    return <>{children}</>;
  }

  return (
    <div className="stack-lg">
      <PageHeader
        title={title}
        subtitle={subtitle}
        badge={
          <span className="badge badge-overdue">
            <ShieldAlert size={12} aria-hidden="true" />
            <span>Restricted Access</span>
          </span>
        }
      />

      <AlertBanner variant="danger" title="Access Denied — Authorized Staff Only">
        {currentUser ? (
          <>
            Your current role (<strong>{ROLE_LABELS[currentUser.role]}</strong>) does not have
            permission to view Utilization Reports or edit University Finance Asset IDs. Switch to{' '}
            <strong>Mr. Jonas Richter (Makerspace Manager)</strong> or{' '}
            <strong>Mr. Paul Becker (Finance Staff)</strong> via University SSO or the demo persona
            switcher.
          </>
        ) : (
          <>
            You must sign in via University SSO as a <strong>Makerspace Manager</strong> or{' '}
            <strong>Finance Staff</strong> member to access this page.
          </>
        )}
      </AlertBanner>

      <EmptyState
        title="Manager or Finance Staff role required"
        description="Regular borrowers and loan desk student assistants cannot access utilization reporting or finance asset registry controls."
        action={
          <div className="row-wrap" style={{ justifyContent: 'center' }}>
            <Link to={ROUTES.login} state={{ from: location.pathname }}>
              <Button variant="primary" size="sm">
                <KeyRound size={14} aria-hidden="true" />
                <span>Sign In via University SSO</span>
              </Button>
            </Link>
            <Link to={ROUTES.catalogue}>
              <Button variant="secondary" size="sm">
                Return to Catalogue
              </Button>
            </Link>
          </div>
        }
      />
    </div>
  );
}
