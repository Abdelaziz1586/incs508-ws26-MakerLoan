import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  headerAction?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Card({
  title,
  headerAction,
  footer,
  children,
  className = '',
}: CardProps) {
  return (
    <section className={`card ${className}`.trim()}>
      {(title || headerAction) && (
        <header className="card-header">
          {title ? <h2 className="card-title">{title}</h2> : <span />}
          {headerAction}
        </header>
      )}
      <div className="card-body">{children}</div>
      {footer && <footer className="card-footer">{footer}</footer>}
    </section>
  );
}
