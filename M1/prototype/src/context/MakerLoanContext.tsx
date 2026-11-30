import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  INITIAL_SIMULATED_NOW,
  SEED_CLEARANCES,
  SEED_EQUIPMENT,
  SEED_LOANS,
  SEED_NOTIFICATIONS,
  SEED_RESERVATIONS,
  SEED_USERS,
} from '../data/seedData';
import type {
  EquipmentItem,
  Loan,
  NotificationItem,
  Reservation,
  SafetyClearance,
} from '../types/domain';
import { addHours } from '../utils/dates';
import { MakerLoanContext, type MakerLoanContextValue } from './useMakerLoan';

const STORAGE_KEY = 'makerloan.prototype.v1';

interface PersistedState {
  equipment: EquipmentItem[];
  reservations: Reservation[];
  loans: Loan[];
  notifications: NotificationItem[];
  clearances: SafetyClearance[];
  currentUserId: string | null;
  simulatedNow: string;
}

function getDefaultState(): PersistedState {
  return {
    equipment: SEED_EQUIPMENT,
    reservations: SEED_RESERVATIONS,
    loans: SEED_LOANS,
    notifications: SEED_NOTIFICATIONS,
    clearances: SEED_CLEARANCES,
    currentUserId: SEED_USERS[0].id,
    simulatedNow: INITIAL_SIMULATED_NOW,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultState();
    return {
      equipment: parsed.equipment ?? defaults.equipment,
      reservations: parsed.reservations ?? defaults.reservations,
      loans: parsed.loans ?? defaults.loans,
      notifications: parsed.notifications ?? defaults.notifications,
      clearances: parsed.clearances ?? defaults.clearances,
      currentUserId:
        parsed.currentUserId === undefined ? defaults.currentUserId : parsed.currentUserId,
      simulatedNow: parsed.simulatedNow ?? defaults.simulatedNow,
    };
  } catch {
    return getDefaultState();
  }
}

export function MakerLoanProvider({ children }: { children: ReactNode }) {
  const [initial] = useState<PersistedState>(() => loadState());
  const [equipment, setEquipment] = useState<EquipmentItem[]>(initial.equipment);
  const [reservations, setReservations] = useState<Reservation[]>(initial.reservations);
  const [loans, setLoans] = useState<Loan[]>(initial.loans);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initial.notifications);
  const [clearances, setClearances] = useState<SafetyClearance[]>(initial.clearances);
  const [currentUserId, setCurrentUserId] = useState<string | null>(initial.currentUserId);
  const [simulatedNow, setSimulatedNow] = useState<string>(initial.simulatedNow);

  useEffect(() => {
    const snapshot: PersistedState = {
      equipment,
      reservations,
      loans,
      notifications,
      clearances,
      currentUserId,
      simulatedNow,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }, [equipment, reservations, loans, notifications, clearances, currentUserId, simulatedNow]);

  const currentUser = useMemo(
    () => SEED_USERS.find((u) => u.id === currentUserId) ?? null,
    [currentUserId],
  );

  const loginWithUniversityId = (userId: string) => {
    setCurrentUserId(userId);
  };

  const logout = () => {
    setCurrentUserId(null);
  };

  const advanceSimulatedHours = (hours: number) => {
    setSimulatedNow((prev) => addHours(prev, hours));
  };

  const resetPrototypeData = () => {
    const defaults = getDefaultState();
    setEquipment(defaults.equipment);
    setReservations(defaults.reservations);
    setLoans(defaults.loans);
    setNotifications(defaults.notifications);
    setClearances(defaults.clearances);
    setCurrentUserId(defaults.currentUserId);
    setSimulatedNow(defaults.simulatedNow);
    localStorage.removeItem(STORAGE_KEY);
  };

  const value: MakerLoanContextValue = {
    users: SEED_USERS,
    equipment,
    reservations,
    loans,
    notifications,
    clearances,
    currentUser,
    simulatedNow,
    setEquipment,
    setReservations,
    setLoans,
    setNotifications,
    setClearances,
    loginWithUniversityId,
    logout,
    advanceSimulatedHours,
    resetPrototypeData,
  };

  return <MakerLoanContext.Provider value={value}>{children}</MakerLoanContext.Provider>;
}
