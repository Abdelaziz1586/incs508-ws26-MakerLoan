import { AlertBanner, Card, PageHeader } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';

/**
 * OWNER: Kareem
 * FEATURE: F4 — University Notification Interface & Return Reminders (R11)
 */
export function NotificationsPage() {
  const { currentUser, notifications } = useMakerLoan();
  const userNotifications = currentUser
    ? notifications.filter((n) => n.userId === currentUser.id)
    : [];

  return (
    <div className="stack-lg">
      <PageHeader
        title="Notifications"
        subtitle="University notification interface for 24-hour pre-deadline and daily overdue reminders."
      />

      <AlertBanner variant="info" title="Skeleton Page — Ready for Implementation (Kareem)">
        Currently {userNotifications.length} notification(s) for{' '}
        {currentUser ? currentUser.name : 'guest'}. The unread badge in the top navbar updates
        automatically from <code>useMakerLoan().notifications</code>.
      </AlertBanner>

      <Card title="TODO Checklist (R11)">
        <ul className="stack-sm text-sm">
          <li>Render notifications list with unread highlight, timestamp, and mark-as-read action.</li>
          <li>
            In <code>useOverdueMonitor.ts</code>, create a 24h-before reminder when{' '}
            <code>0 &lt; hoursUntilDue &lt;= 24</code> and daily reminders every 24h after due date.
          </li>
          <li>Use <code>dedupeKey</code> so reminders do not duplicate on re-render.</li>
        </ul>
      </Card>
    </div>
  );
}
