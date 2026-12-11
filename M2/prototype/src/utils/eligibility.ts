import {
  ROLE_MAX_LOAN_DAYS,
  type EquipmentItem,
  type Loan,
  type User,
} from '../types/domain';
import { daysBetween } from './dates';

/**
 * Shared eligibility checks enforcing SRS R04, R09, and R21 consistently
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

export function getMaxLoanDaysForUser(user: User): number {
  return ROLE_MAX_LOAN_DAYS[user.role];
}

export interface EligibilityResult {
  eligible: boolean;
  reasons: string[];
}

export function validateBorrowEligibility(params: {
  borrower: User;
  equipment?: EquipmentItem;
  loans: Loan[];
  nowIso: string;
  pickupIso?: string;
  returnIso?: string;
}): EligibilityResult {
  const { borrower, loans, nowIso, pickupIso, returnIso } = params;
  const reasons: string[] = [];

  // SRS R09 & R21: Overdue block across reservations and check-out
  const overdueLoans = getOverdueLoansForBorrower(loans, borrower.id, nowIso);
  if (overdueLoans.length > 0) {
    reasons.push(
      `Borrower has ${overdueLoans.length} overdue item(s) and cannot reserve or check out equipment until returned (R09/R21).`,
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
