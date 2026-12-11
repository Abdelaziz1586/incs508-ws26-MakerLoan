import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="empty-state stack-sm">
      <strong>{title}</strong>
      {description && <p className="text-sm">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
