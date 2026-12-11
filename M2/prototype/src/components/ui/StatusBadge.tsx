import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import type {
  ClearanceStatus,
  EquipmentStatus,
  LoanStatus,
  PhysicalCondition,
  ReservationStatus,
  TakeHomePolicy,
} from '../../types/domain';

type BadgeValue =
  | EquipmentStatus
  | ReservationStatus
  | LoanStatus
  | PhysicalCondition
  | TakeHomePolicy
  | ClearanceStatus;

interface StatusBadgeProps {
  value: BadgeValue;
}

const STYLE_MAP: Record<BadgeValue, { className: string; Icon: typeof CheckCircle2 }> = {
  Available: { className: 'badge-available', Icon: CheckCircle2 },
  Reserved: { className: 'badge-reserved', Icon: CalendarClock },
  'Checked-out': { className: 'badge-checked-out', Icon: Clock },
  'Undergoing-repairs': { className: 'badge-repairs', Icon: Wrench },
  Active: { className: 'badge-checked-out', Icon: Clock },
  Collected: { className: 'badge-available', Icon: CheckCircle2 },
  Cancelled: { className: 'badge-neutral', Icon: XCircle },
  Expired: { className: 'badge-overdue', Icon: AlertTriangle },
  Overdue: { className: 'badge-overdue', Icon: AlertTriangle },
  Returned: { className: 'badge-available', Icon: CheckCircle2 },
  Good: { className: 'badge-available', Icon: CheckCircle2 },
  Damaged: { className: 'badge-repairs', Icon: AlertTriangle },
  'Missing Parts': { className: 'badge-overdue', Icon: XCircle },
  'Take-Home': { className: 'badge-neutral', Icon: CheckCircle2 },
  'Maker-Space Only': { className: 'badge-reserved', Icon: ShieldAlert },
  Revoked: { className: 'badge-overdue', Icon: ShieldAlert },
};

export function StatusBadge({ value }: StatusBadgeProps) {
  const { className, Icon } = STYLE_MAP[value] ?? {
    className: 'badge-neutral',
    Icon: ShieldCheck,
  };

  return (
    <span className={`badge ${className}`}>
      <Icon size={12} aria-hidden="true" />
      <span>{value}</span>
    </span>
  );
}
