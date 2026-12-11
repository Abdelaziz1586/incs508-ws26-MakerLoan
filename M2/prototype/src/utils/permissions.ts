import type { EquipmentItem, User } from '../types/domain';

/**
 * SRS R20: Utilization Reports and Finance Asset ID mapping are restricted
 * exclusively to Makerspace Manager and Finance Staff roles.
 */
export function canAccessReportsAndFinance(user: User | null): boolean {
  return user?.role === 'makerspace_manager' || user?.role === 'finance_staff';
}

/**
 * SRS R07/R08: Loan Desk check-out and check-in operations.
 */
export function canAccessLoanDesk(user: User | null): boolean {
  return (
    user?.role === 'student_assistant' ||
    user?.role === 'staff' ||
    user?.role === 'makerspace_manager'
  );
}

const FINANCE_ASSET_ID_PATTERN = /^FIN-[A-Z0-9]+(?:-[A-Z0-9]+)+$/;

/**
 * SRS R17: Validates an official University Finance Asset ID (e.g., FIN-UNI-1042)
 * and ensures it is unique across equipment records.
 */
export function validateFinanceAssetId(
  rawValue: string,
  equipment: EquipmentItem[],
  currentEquipmentId: string,
): string | null {
  const normalized = rawValue.trim().toUpperCase();
  if (!normalized) {
    return 'Finance Asset ID is required (e.g., FIN-UNI-1042).';
  }
  if (!FINANCE_ASSET_ID_PATTERN.test(normalized)) {
    return 'Use the university format starting with FIN- (e.g., FIN-UNI-1042).';
  }
  const duplicate = equipment.find(
    (item) =>
      item.id !== currentEquipmentId &&
      item.financeAssetId.trim().toUpperCase() === normalized,
  );
  if (duplicate) {
    return `Finance Asset ID ${normalized} is already assigned to ${duplicate.name} (${duplicate.assetTag}).`;
  }
  return null;
}
