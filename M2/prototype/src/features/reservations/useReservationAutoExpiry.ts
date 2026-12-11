import { useEffect } from 'react';
import { useMakerLoan } from '../../context/useMakerLoan';
import { addHours, formatDateTime, hoursBetween } from '../../utils/dates';

/**
 * OWNER: Youssef (F2 — R05)
 * Automatically cancels/expires Active reservations that were not collected
 * within 24 hours of their scheduled pickup time and restores item availability.
 */
export function useReservationAutoExpiry(): void {
  const {
    equipment,
    reservations,
    simulatedNow,
    setEquipment,
    setReservations,
    setNotifications,
  } = useMakerLoan();

  useEffect(() => {
    const expiredList = reservations.filter(
      (r) => r.status === 'Active' && hoursBetween(r.pickupDate, simulatedNow) >= 24,
    );

    if (expiredList.length === 0) return;

    const expiredIds = new Set(expiredList.map((r) => r.id));
    const stillActiveEquipmentIds = new Set(
      reservations
        .filter((r) => r.status === 'Active' && !expiredIds.has(r.id))
        .map((r) => r.equipmentId),
    );
    const equipmentToRelease = new Set(
      expiredList
        .map((r) => r.equipmentId)
        .filter((eqId) => !stillActiveEquipmentIds.has(eqId)),
    );

    setReservations((prev) =>
      prev.map((r) =>
        expiredIds.has(r.id)
          ? {
              ...r,
              status: 'Expired',
              statusNote: `Automatically cancelled/expired: not collected within 24h of scheduled pickup (${formatDateTime(
                addHours(r.pickupDate, 24),
              )}) (R05).`,
            }
          : r,
      ),
    );

    if (equipmentToRelease.size > 0) {
      setEquipment((prev) =>
        prev.map((eq) =>
          equipmentToRelease.has(eq.id) && eq.status === 'Reserved'
            ? { ...eq, status: 'Available' }
            : eq,
        ),
      );
    }

    setNotifications((prev) => {
      const existingKeys = new Set(prev.map((n) => n.dedupeKey).filter(Boolean));
      const newNotifications = expiredList
        .filter((res) => !existingKeys.has(`res-expired:${res.id}`))
        .map((res) => {
          const item = equipment.find((e) => e.id === res.equipmentId);
          return {
            id: `notif-exp-${res.id}`,
            userId: res.borrowerId,
            reservationId: res.id,
            type: 'reservation_expired' as const,
            title: 'Reservation Expired (24h Uncollected)',
            message: `Your reservation for ${
              item ? `${item.name} (${item.assetTag})` : res.equipmentId
            } was automatically cancelled because it was not collected within 24 hours of the scheduled pickup time.`,
            createdAt: simulatedNow,
            read: false,
            dedupeKey: `res-expired:${res.id}`,
          };
        });

      return newNotifications.length > 0 ? [...newNotifications, ...prev] : prev;
    });
  }, [equipment, reservations, simulatedNow, setEquipment, setNotifications, setReservations]);
}
