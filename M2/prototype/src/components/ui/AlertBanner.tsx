import type { ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

interface AlertBannerProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
}

const ICONS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

export function AlertBanner({
  variant = 'info',
  title,
  children,
}: AlertBannerProps) {
  const Icon = ICONS[variant];

  return (
    <div className={`alert alert-${variant}`} role="status">
      <Icon size={18} className="alert-icon" aria-hidden="true" />
      <div className="alert-body">
        {title && <strong>{title}</strong>}
        <div>{children}</div>
      </div>
    </div>
  );
}
