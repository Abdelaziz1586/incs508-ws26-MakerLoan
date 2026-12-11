import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LogIn, LogOut, Wrench } from 'lucide-react';
import { NAV_ITEMS, ROUTES } from '../../app/routes';
import { useMakerLoan } from '../../context/useMakerLoan';
import { useOverdueMonitor } from '../../features/overdue/useOverdueMonitor';
import { useReservationAutoExpiry } from '../../features/reservations/useReservationAutoExpiry';
import { Button } from '../ui';
import { DemoControlBar } from './DemoControlBar';

export function AppLayout({ children }: { children: ReactNode }) {
  const { currentUser, notifications, logout } = useMakerLoan();

  // Global background lifecycle hooks (implemented separately by Youssef & Kareem)
  useReservationAutoExpiry();
  useOverdueMonitor();

  const unreadCount = currentUser
    ? notifications.filter((n) => n.userId === currentUser.id && !n.read).length
    : 0;

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (!item.allowedRoles) return true;
    return currentUser !== null && item.allowedRoles.includes(currentUser.role);
  });

  return (
    <div className="app-shell">
      <DemoControlBar />

      <header className="top-nav">
        <div className="container top-nav-inner">
          <Link to={ROUTES.catalogue} className="brand">
            <span className="brand-mark">
              <Wrench size={18} aria-hidden="true" />
            </span>
            <span>MakerLoan</span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {visibleNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROUTES.catalogue}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'nav-link--active' : ''}`.trim()
                }
              >
                <span>{item.label}</span>
                {item.to === ROUTES.notifications && unreadCount > 0 && (
                  <span className="nav-count" aria-label={`${unreadCount} unread notifications`}>
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div>
            {currentUser ? (
              <Button variant="secondary" size="sm" onClick={logout}>
                <LogOut size={14} aria-hidden="true" />
                <span>Sign Out</span>
              </Button>
            ) : (
              <Link to={ROUTES.login}>
                <Button variant="primary" size="sm">
                  <LogIn size={14} aria-hidden="true" />
                  <span>University SSO</span>
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="container main-content">{children}</main>
    </div>
  );
}
