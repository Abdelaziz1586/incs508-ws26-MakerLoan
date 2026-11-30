import { useEffect } from 'react';
import { useMakerLoan } from '../../context/useMakerLoan';
import type { NotificationItem } from '../../types/domain';
import { formatDateTime, hoursBetween } from '../../utils/dates';

/**
 * OWNER: Kareem (F4 — R10 & R11)
 *
 * R10: flips Active loans past their due date to Overdue.
 * R11: adds one reminder within 24h of the due date, then one overdue reminder
 * per 24h window while the loan is unreturned. Every setter returns `prev`
 * unchanged when there is nothing to do, so the effect cannot loop.
 */
export function useOverdueMonitor(): void {
  const { loans, equipment, simulatedNow, setLoans, setNotifications } = useMakerLoan();

  useEffect(() => {
    // R10 — status flip
    setLoans((prev) => {
      const needsFlip = prev.some(
        (l) => l.status === 'Active' && hoursBetween(l.dueDate, simulatedNow) > 0,
      );
      if (!needsFlip) return prev;
      return prev.map((l) =>
        l.status === 'Active' && hoursBetween(l.dueDate, simulatedNow) > 0
          ? { ...l, status: 'Overdue' }
          : l,
      );
    });

    // R11 — reminders
    setNotifications((prev) => {
      const added: NotificationItem[] = [];

      for (const loan of loans) {
        if (loan.status === 'Returned') continue;
        const item = equipment.find((e) => e.id === loan.equipmentId);
        const itemLabel = item ? `${item.name} (${item.assetTag})` : 'Your loaned item';
        const hoursUntilDue = hoursBetween(simulatedNow, loan.dueDate);

        if (hoursUntilDue > 0 && hoursUntilDue <= 24) {
          const dedupeKey = `loan-${loan.id}:reminder-24h`;
          if (!prev.some((n) => n.dedupeKey === dedupeKey)) {
            added.push({
              id: `notif-${dedupeKey}`,
              userId: loan.borrowerId,
              loanId: loan.id,
              type: 'reminder_24h',
              title: 'Return due within 24 hours',
              message: `${itemLabel} is due back on ${formatDateTime(loan.dueDate)}.`,
              createdAt: simulatedNow,
              read: false,
              dedupeKey,
            });
          }
        }

        if (hoursUntilDue < 0) {
          const recent = prev.some(
            (n) =>
              n.loanId === loan.id &&
              n.type === 'overdue_daily' &&
              hoursBetween(n.createdAt, simulatedNow) < 24,
          );
          if (!recent) {
            const dayNumber = Math.floor(-hoursUntilDue / 24) + 1;
            const dedupeKey = `loan-${loan.id}:overdue:${simulatedNow}`;
            added.push({
              id: `notif-${dedupeKey}`,
              userId: loan.borrowerId,
              loanId: loan.id,
              type: 'overdue_daily',
              title: 'Overdue: please return',
              message: `${itemLabel} is ${dayNumber} day${dayNumber === 1 ? '' : 's'} overdue. New reservations and check-outs are blocked until it is returned.`,
              createdAt: simulatedNow,
              read: false,
              dedupeKey,
            });
          }
        }
      }

      if (added.length === 0) return prev;
      return [...added.reverse(), ...prev];
    });
  }, [loans, equipment, simulatedNow, setLoans, setNotifications]);
}
