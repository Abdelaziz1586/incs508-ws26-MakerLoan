import { Link } from 'react-router-dom';
import { CalendarClock, MapPin, ShieldAlert, ShieldCheck } from 'lucide-react';
import { ROUTES } from '../../app/routes';
import { Button, Card, StatusBadge } from '../../components/ui';
import type { EquipmentItem } from '../../types/domain';
import { formatDateTime } from '../../utils/dates';

interface EquipmentCardProps {
  item: EquipmentItem;
  hasSafetyClearance: boolean;
  isSignedIn: boolean;
}

export function EquipmentCard({ item, hasSafetyClearance, isSignedIn }: EquipmentCardProps) {
  const isAvailable = item.status === 'Available';

  return (
    <Card
      footer={
        <div className="row-between">
          <span className="row text-xs text-muted" style={{ gap: '0.3rem' }}>
            <MapPin size={13} aria-hidden="true" />
            <span>{item.location}</span>
          </span>
          <Link to={ROUTES.equipmentDetailPath(item.id)}>
            <Button size="sm" variant={isAvailable ? 'primary' : 'secondary'}>
              {isAvailable ? 'Reserve' : 'Details'}
            </Button>
          </Link>
        </div>
      }
    >
      <div className="stack-sm" style={{ height: '100%', justifyContent: 'space-between' }}>
        <div className="stack-sm">
          <div className="row-between">
            <span className="text-xs text-muted" style={{ fontWeight: 600 }}>
              {item.assetTag} • {item.category}
            </span>
          </div>

          <Link
            to={ROUTES.equipmentDetailPath(item.id)}
            style={{ fontWeight: 600, fontSize: 'var(--text-base)', color: 'var(--color-text)' }}
          >
            {item.name}
          </Link>

          <p className="text-sm text-muted">{item.description}</p>
        </div>

        <div className="stack-sm" style={{ marginTop: 'var(--space-2)' }}>
          <div className="row-wrap" style={{ gap: 'var(--space-2)' }}>
            <StatusBadge value={item.status} />
            <StatusBadge value={item.takeHomePolicy} />
          </div>

          {item.status === 'Checked-out' && item.expectedReturnDate && (
            <div
              className="row text-xs"
              style={{
                gap: '0.35rem',
                color: 'var(--status-checked-out-text)',
                fontWeight: 500,
              }}
            >
              <CalendarClock size={14} aria-hidden="true" style={{ flexShrink: 0 }} />
              <span>Expected return: {formatDateTime(item.expectedReturnDate)}</span>
            </div>
          )}

          {item.requiresSafetyClearance && (
            <div
              className="row text-xs"
              style={{
                gap: '0.35rem',
                color:
                  isSignedIn && hasSafetyClearance
                    ? 'var(--status-available-text)'
                    : 'var(--status-repairs-text)',
              }}
            >
              {isSignedIn && hasSafetyClearance ? (
                <>
                  <ShieldCheck size={14} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>Safety clearance active</span>
                </>
              ) : (
                <>
                  <ShieldAlert size={14} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>Safety briefing required</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
