import { Link } from 'react-router-dom';
import { Button, EmptyState, PageHeader } from '../../components/ui';
import { ROUTES } from '../../app/routes';
import { useMakerLoan } from '../../context/useMakerLoan';
import { formatDateTime } from '../../utils/dates';

/**
 * OWNER: Kareem
 * FEATURE: F4 — University Notification Interface & Return Reminders (R11)
 */
export function NotificationsPage() {
  const { currentUser, notifications, setNotifications } = useMakerLoan();

  const subtitle = 'Reminders delivered through the university notification service.';

  if (!currentUser) {
    return (
      <div className="stack-lg">
        <PageHeader title="Notifications" subtitle={subtitle} />
        <EmptyState
          title="Sign in to see notifications"
          description="Notifications are sent to your university account."
          action={<Link to={ROUTES.login} className="btn btn-primary btn-md">Sign in</Link>}
        />
      </div>
    );
  }

  const mine = notifications
    .filter((n) => n.userId === currentUser.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const unreadCount = mine.filter((n) => !n.read).length;

  const markRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((n) => (n.userId === currentUser.id && !n.read ? { ...n, read: true } : n)),
    );
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="Notifications"
        subtitle={subtitle}
        actions={
          unreadCount > 0 ? (
            <Button variant="secondary" onClick={markAllRead}>
              Mark all as read
            </Button>
          ) : undefined
        }
      />

      {mine.length === 0 ? (
        <EmptyState title="No notifications" description="Return reminders appear here." />
      ) : (
        <ul className="notification-list">
          {mine.map((n) => (
            <li
              key={n.id}
              className={`notification-item ${n.read ? '' : 'notification-item--unread'}`.trim()}
            >
              <div className="stack-sm">
                <strong>{n.title}</strong>
                <p className="text-sm">{n.message}</p>
                <span className="text-xs text-muted">{formatDateTime(n.createdAt)}</span>
              </div>
              {!n.read && (
                <Button size="sm" variant="secondary" onClick={() => markRead(n.id)}>
                  Mark as read
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
