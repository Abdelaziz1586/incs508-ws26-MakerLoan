import { Clock, RotateCcw, UserCheck } from 'lucide-react';
import { useMakerLoan } from '../../context/useMakerLoan';
import { ROLE_LABELS } from '../../types/domain';
import { formatDateTime } from '../../utils/dates';

/**
 * Prototype utility strip allowing quick testing of SSO roles (R06),
 * 24h reservation expiry (R05), and overdue/reminder cycles (R10, R11).
 */
export function DemoControlBar() {
  const {
    users,
    currentUser,
    simulatedNow,
    loginWithUniversityId,
    logout,
    advanceSimulatedHours,
    resetPrototypeData,
  } = useMakerLoan();

  return (
    <div className="demo-bar">
      <div className="container demo-bar-inner">
        <div className="demo-bar-group">
          <UserCheck size={14} aria-hidden="true" />
          <span>SSO Persona:</span>
          <select
            aria-label="Switch University SSO user"
            className="demo-select"
            value={currentUser?.id ?? ''}
            onChange={(e) => {
              if (e.target.value) {
                loginWithUniversityId(e.target.value);
              } else {
                logout();
              }
            }}
          >
            <option value="">Signed Out (Guest)</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} — {ROLE_LABELS[u.role]}
              </option>
            ))}
          </select>
        </div>

        <div className="demo-bar-group">
          <Clock size={14} aria-hidden="true" />
          <span>Sim Clock: {formatDateTime(simulatedNow)}</span>
          <button
            type="button"
            className="demo-btn"
            onClick={() => advanceSimulatedHours(6)}
          >
            +6h
          </button>
          <button
            type="button"
            className="demo-btn"
            onClick={() => advanceSimulatedHours(24)}
          >
            +24h
          </button>
          <button
            type="button"
            className="demo-btn"
            onClick={resetPrototypeData}
            title="Reset prototype seed data"
          >
            <span className="row" style={{ gap: '0.25rem' }}>
              <RotateCcw size={12} aria-hidden="true" />
              Reset
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
