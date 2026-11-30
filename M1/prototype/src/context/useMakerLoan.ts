import { createContext, useContext, type Dispatch, type SetStateAction } from 'react';
import type {
  EquipmentItem,
  Loan,
  NotificationItem,
  Reservation,
  SafetyClearance,
  User,
} from '../types/domain';

export interface MakerLoanContextValue {
  users: User[];
  equipment: EquipmentItem[];
  reservations: Reservation[];
  loans: Loan[];
  notifications: NotificationItem[];
  clearances: SafetyClearance[];
  currentUser: User | null;
  simulatedNow: string;
  setEquipment: Dispatch<SetStateAction<EquipmentItem[]>>;
  setReservations: Dispatch<SetStateAction<Reservation[]>>;
  setLoans: Dispatch<SetStateAction<Loan[]>>;
  setNotifications: Dispatch<SetStateAction<NotificationItem[]>>;
  setClearances: Dispatch<SetStateAction<SafetyClearance[]>>;
  loginWithUniversityId: (userId: string) => void;
  logout: () => void;
  advanceSimulatedHours: (hours: number) => void;
  resetPrototypeData: () => void;
}

export const MakerLoanContext = createContext<MakerLoanContextValue | null>(null);

export function useMakerLoan(): MakerLoanContextValue {
  const ctx = useContext(MakerLoanContext);
  if (!ctx) {
    throw new Error('useMakerLoan must be used inside <MakerLoanProvider>.');
  }
  return ctx;
}
