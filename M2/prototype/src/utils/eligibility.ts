import {
  ROLE_MAX_LOAN_DAYS,
  SAFETY_RESTRICTED_CATEGORIES,
  type EquipmentCategory,
  type EquipmentItem,
  type Loan,
  type SafetyClearance,
  type User,
} from '../types/domain';
import { daysBetween } from './dates';

/**
 * Shared eligibility checks enforcing SRS R04, R09, and R13 consistently
 * across both Reservations (Youssef) and Loan Desk Check-Out (Kareem).
 */

export function getOverdueLoansForBorrower(
  loans: Loan[],
  borrowerId: string,
  nowIso: string,
): Loan[] {
  const nowMs = new Date(nowIso).getTime();
  return loans.filter(
    (loan) =>
      loan.borrowerId === borrowerId &&
      loan.status !== 'Returned' &&
      (loan.status === 'Overdue' || new Date(loan.dueDate).getTime() < nowMs),
  );
}

export function isCategorySafetyRestricted(category: EquipmentCategory): boolean {
  return SAFETY_RESTRICTED_CATEGORIES.includes(category);
}

export function hasActiveSafetyClearance(
  clearances: SafetyClearance[],
  borrowerId: string,
  category: EquipmentCategory,
): boolean {
  if (!isCategorySafetyRestricted(category)) return true;
  return clearances.some(
    (c) =>
      c.borrowerId === borrowerId &&
      c.category === category &&
      c.status === 'Active',
  );
}

export function getMaxLoanDaysForUser(user: User): number {
  return ROLE_MAX_LOAN_DAYS[user.role];
}

export interface EligibilityResult {
  eligible: boolean;
  reasons: string[];
}

export function validateBorrowEligibility(params: {
  borrower: User;
  equipment: EquipmentItem;
  loans: Loan[];
  clearances: SafetyClearance[];
  nowIso: string;
  pickupIso?: string;
  returnIso?: string;
}): EligibilityResult {
  const { borrower, equipment, loans, clearances, nowIso, pickupIso, returnIso } = params;
  const reasons: string[] = [];

  // SRS R09: Overdue block
  const overdueLoans = getOverdueLoansForBorrower(loans, borrower.id, nowIso);
  if (overdueLoans.length > 0) {
    reasons.push(
      `Borrower has ${overdueLoans.length} overdue item(s) and cannot reserve or check out equipment until returned (R09).`,
    );
  }

  // SRS R13: Safety briefing clearance check
  if (
    equipment.requiresSafetyClearance &&
    !hasActiveSafetyClearance(clearances, borrower.id, equipment.category)
  ) {
    reasons.push(
      `Active safety briefing clearance is required for "${equipment.category}" before booking or checking out this item (R13).`,
    );
  }

  // SRS R04: Role max loan duration check (when dates are provided)
  if (pickupIso && returnIso) {
    const durationDays = daysBetween(pickupIso, returnIso);
    const maxDays = getMaxLoanDaysForUser(borrower);
    if (durationDays <= 0) {
      reasons.push('Return date/time must be after pickup date/time.');
    } else if (durationDays > maxDays) {
      reasons.push(
        `Requested loan (${durationDays.toFixed(1)} days) exceeds ${borrower.role} maximum of ${maxDays} day(s) (R04).`,
      );
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}
