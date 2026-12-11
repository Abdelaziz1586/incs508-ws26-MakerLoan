/**
 * SINGLE SOURCE OF TRUTH FOR ALL SRS ENTITIES & CONSTANTS
 * Both developers share these contracts so features integrate cleanly without conflicts.
 */

export type UserRole = 'student' | 'staff' | 'student_assistant' | 'safety_officer';

export const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student Borrower',
  staff: 'Staff Borrower',
  student_assistant: 'Loan Desk Student Assistant',
  safety_officer: 'Safety Officer / Staff',
};

/** SRS R04: Role-based maximum loan duration in days */
export const ROLE_MAX_LOAN_DAYS: Record<UserRole, number> = {
  student: 3,
  student_assistant: 3,
  staff: 7,
  safety_officer: 7,
};

/** SRS R06: Authenticated exclusively via University SSO (never stores local passwords) */
export interface User {
  id: string;
  universityId: string;
  name: string;
  email: string;
  department: string;
  role: UserRole;
}

export type EquipmentCategory =
  | 'Cameras & Optics'
  | 'Power Tools'
  | 'Measuring Instruments'
  | 'Electronics & Kits'
  | 'Laser & Fabrication';

export const EQUIPMENT_CATEGORIES: EquipmentCategory[] = [
  'Cameras & Optics',
  'Power Tools',
  'Measuring Instruments',
  'Electronics & Kits',
  'Laser & Fabrication',
];

/** SRS R13 & R14: Categories that require active safety briefing clearance */
export const SAFETY_RESTRICTED_CATEGORIES: EquipmentCategory[] = [
  'Power Tools',
  'Laser & Fabrication',
];

/** SRS R01: Usage / take-home policy */
export type TakeHomePolicy = 'Take-Home' | 'Maker-Space Only';

/** SRS R02: Equipment statuses */
export type EquipmentStatus =
  | 'Available'
  | 'Reserved'
  | 'Undergoing-repairs'
  | 'Checked-out';

export interface EquipmentItem {
  id: string;
  assetTag: string;
  name: string;
  category: EquipmentCategory;
  takeHomePolicy: TakeHomePolicy;
  status: EquipmentStatus;
  location: string;
  description: string;
  requiresSafetyClearance: boolean;
  /** SRS R02: Required when status is 'Checked-out' */
  expectedReturnDate?: string;
}

/** SRS R04 & R05: Reservations */
export type ReservationStatus = 'Active' | 'Collected' | 'Cancelled' | 'Expired';

export interface Reservation {
  id: string;
  equipmentId: string;
  borrowerId: string;
  pickupDate: string;
  returnDate: string;
  status: ReservationStatus;
  createdAt: string;
  statusNote?: string;
}

/** SRS R08: Physical condition recorded on check-in */
export type PhysicalCondition = 'Good' | 'Damaged' | 'Missing Parts';

/** SRS R10: Loan lifecycle status */
export type LoanStatus = 'Active' | 'Overdue' | 'Returned';

export interface Loan {
  id: string;
  equipmentId: string;
  borrowerId: string;
  reservationId?: string;
  checkoutType: 'reservation' | 'walk-in';
  checkedOutById: string;
  checkedOutAt: string;
  dueDate: string;
  returnedAt?: string;
  checkedInById?: string;
  returnCondition?: PhysicalCondition;
  conditionNotes?: string;
  status: LoanStatus;
}

/** SRS R11: Notifications */
export type NotificationType =
  | 'reminder_24h'
  | 'overdue_daily'
  | 'reservation_expired'
  | 'general';

export interface NotificationItem {
  id: string;
  userId: string;
  loanId?: string;
  reservationId?: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  /** Prevents duplicate notifications for the same day/cycle (e.g. "loan-2:2026-12-01") */
  dedupeKey?: string;
}

/** SRS R13 & R14: Safety briefing clearances per borrower & equipment category */
export type ClearanceStatus = 'Active' | 'Revoked';

export interface SafetyClearance {
  id: string;
  borrowerId: string;
  category: EquipmentCategory;
  status: ClearanceStatus;
  grantedById: string;
  updatedAt: string;
  notes?: string;
}
