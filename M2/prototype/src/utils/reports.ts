import type { EquipmentCategory, EquipmentItem, Loan, User } from '../types/domain';
import { formatDate } from './dates';

export type SemesterKey = 'all' | 'fall_2026' | 'summer_2026' | 'spring_2026';

export interface SemesterOption {
  key: SemesterKey;
  label: string;
  shortLabel: string;
  startDate?: string;
  endDate?: string;
}

export const SEMESTER_OPTIONS: SemesterOption[] = [
  {
    key: 'all',
    label: 'All Semesters',
    shortLabel: 'All Semesters',
  },
  {
    key: 'fall_2026',
    label: 'Fall 2026 (Sep–Dec 2026)',
    shortLabel: 'Fall 2026',
    startDate: '2026-09-01',
    endDate: '2026-12-31',
  },
  {
    key: 'summer_2026',
    label: 'Summer 2026 (Jul–Aug 2026)',
    shortLabel: 'Summer 2026',
    startDate: '2026-07-01',
    endDate: '2026-08-31',
  },
  {
    key: 'spring_2026',
    label: 'Spring 2026 (Feb–Jun 2026)',
    shortLabel: 'Spring 2026',
    startDate: '2026-02-01',
    endDate: '2026-06-30',
  },
];

export interface ReportFilterState {
  semester: SemesterKey;
  startDate: string;
  endDate: string;
  category: 'all' | EquipmentCategory;
}

export interface EquipmentUtilizationRow {
  item: EquipmentItem;
  totalLoans: number;
  activeLoans: number;
  overdueLoans: number;
  damagedOrMissingCount: number;
  lastCheckedOutAt?: string;
}

export interface MonthlyDemandBucket {
  monthKey: string;
  label: string;
  count: number;
  overdueCount: number;
  isPeak: boolean;
  academicWindow?: string;
}

export interface WeeklyDemandBucket {
  weekKey: string;
  label: string;
  count: number;
  isPeak: boolean;
}

export interface DamageLogEntry {
  loan: Loan;
  item?: EquipmentItem;
  borrower?: User;
  checkedInBy?: User;
}

export interface UtilizationReportData {
  filteredEquipment: EquipmentItem[];
  filteredLoans: Loan[];
  summary: {
    totalLoans: number;
    activeLoans: number;
    overdueLoans: number;
    activeOverdueLoans: number;
    lateReturnedLoans: number;
    damagedOrMissingCount: number;
    inRepairCount: number;
    peakMonth: MonthlyDemandBucket | null;
    peakWeek: WeeklyDemandBucket | null;
  };
  equipmentRows: EquipmentUtilizationRow[];
  monthlyDemand: MonthlyDemandBucket[];
  peakWeeks: WeeklyDemandBucket[];
  damageLogs: DamageLogEntry[];
  itemsUnderRepair: EquipmentItem[];
}

/**
 * Determines whether a loan is currently overdue or was returned past its due date.
 */
export function isLoanOverdueEvent(loan: Loan, nowIso: string): boolean {
  const dueMs = new Date(loan.dueDate).getTime();
  if (loan.status === 'Overdue') return true;
  if (loan.status !== 'Returned') {
    return new Date(nowIso).getTime() > dueMs;
  }
  if (loan.returnedAt) {
    return new Date(loan.returnedAt).getTime() > dueMs;
  }
  return false;
}

function toDayStartMs(dateStr: string): number {
  return new Date(`${dateStr}T00:00:00.000Z`).getTime();
}

function toDayEndMs(dateStr: string): number {
  return new Date(`${dateStr}T23:59:59.999Z`).getTime();
}

function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1, 1));
  return date.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function getAcademicWindowHint(monthKey: string): string | undefined {
  const month = Number(monthKey.split('-')[1]);
  if (month === 11 || month === 12) return 'Fall Final Projects & Exams';
  if (month === 10) return 'Fall Midterms & Lab Sprints';
  if (month === 5 || month === 6) return 'Spring Capstone & Exam Window';
  if (month === 3 || month === 4) return 'Spring Midterms';
  return undefined;
}

function getWeekStartUtc(iso: string): Date {
  const d = new Date(iso);
  const utcDay = d.getUTCDay();
  const diffToMonday = utcDay === 0 ? -6 : 1 - utcDay;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + diffToMonday));
}

function formatWeekRange(weekStart: Date): string {
  const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
  const opts: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  };
  const startText = weekStart.toLocaleDateString(undefined, opts);
  const endText = weekEnd.toLocaleDateString(undefined, { ...opts, year: 'numeric' });
  return `${startText} – ${endText}`;
}

export function describeActiveFilters(filters: ReportFilterState): string {
  const sem = SEMESTER_OPTIONS.find((s) => s.key === filters.semester)?.shortLabel ?? 'All Semesters';
  const datePart =
    filters.startDate || filters.endDate
      ? `${filters.startDate || 'Start'} to ${filters.endDate || 'Present'}`
      : 'Full Period';
  const catPart = filters.category === 'all' ? 'All Categories' : filters.category;
  return `${sem} • ${datePart} • ${catPart}`;
}

export function buildUtilizationReport(params: {
  equipment: EquipmentItem[];
  loans: Loan[];
  users: User[];
  filters: ReportFilterState;
  nowIso: string;
}): UtilizationReportData {
  const { equipment, loans, users, filters, nowIso } = params;

  const filteredEquipment =
    filters.category === 'all'
      ? equipment
      : equipment.filter((item) => item.category === filters.category);

  const allowedEquipmentIds = new Set(filteredEquipment.map((item) => item.id));
  const semesterDef = SEMESTER_OPTIONS.find((s) => s.key === filters.semester);

  const semStartMs = semesterDef?.startDate ? toDayStartMs(semesterDef.startDate) : null;
  const semEndMs = semesterDef?.endDate ? toDayEndMs(semesterDef.endDate) : null;
  const customStartMs = filters.startDate ? toDayStartMs(filters.startDate) : null;
  const customEndMs = filters.endDate ? toDayEndMs(filters.endDate) : null;

  const filteredLoans = loans.filter((loan) => {
    if (!allowedEquipmentIds.has(loan.equipmentId)) return false;
    const checkoutMs = new Date(loan.checkedOutAt).getTime();
    if (Number.isNaN(checkoutMs)) return false;

    if (semStartMs !== null && checkoutMs < semStartMs) return false;
    if (semEndMs !== null && checkoutMs > semEndMs) return false;
    if (customStartMs !== null && checkoutMs < customStartMs) return false;
    if (customEndMs !== null && checkoutMs > customEndMs) return false;

    return true;
  });

  // Per-equipment utilization rows
  const equipmentRows: EquipmentUtilizationRow[] = filteredEquipment
    .map((item) => {
      const itemLoans = filteredLoans.filter((l) => l.equipmentId === item.id);
      const activeLoans = itemLoans.filter((l) => l.status !== 'Returned').length;
      const overdueLoans = itemLoans.filter((l) => isLoanOverdueEvent(l, nowIso)).length;
      const damagedOrMissingCount = itemLoans.filter(
        (l) => l.returnCondition === 'Damaged' || l.returnCondition === 'Missing Parts',
      ).length;
      const sortedByCheckout = [...itemLoans].sort((a, b) =>
        b.checkedOutAt.localeCompare(a.checkedOutAt),
      );

      return {
        item,
        totalLoans: itemLoans.length,
        activeLoans,
        overdueLoans,
        damagedOrMissingCount,
        lastCheckedOutAt: sortedByCheckout[0]?.checkedOutAt,
      };
    })
    .sort((a, b) => b.totalLoans - a.totalLoans || a.item.name.localeCompare(b.item.name));

  // Monthly peak demand buckets
  const monthMap = new Map<string, { count: number; overdueCount: number }>();
  const weekMap = new Map<string, { weekStart: Date; count: number }>();

  for (const loan of filteredLoans) {
    const monthKey = loan.checkedOutAt.slice(0, 7);
    const currentMonth = monthMap.get(monthKey) ?? { count: 0, overdueCount: 0 };
    currentMonth.count += 1;
    if (isLoanOverdueEvent(loan, nowIso)) {
      currentMonth.overdueCount += 1;
    }
    monthMap.set(monthKey, currentMonth);

    const weekStart = getWeekStartUtc(loan.checkedOutAt);
    const weekKey = weekStart.toISOString().slice(0, 10);
    const currentWeek = weekMap.get(weekKey) ?? { weekStart, count: 0 };
    currentWeek.count += 1;
    weekMap.set(weekKey, currentWeek);
  }

  const maxMonthCount = Math.max(0, ...Array.from(monthMap.values()).map((v) => v.count));
  const monthlyDemand: MonthlyDemandBucket[] = Array.from(monthMap.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([monthKey, stats]) => ({
      monthKey,
      label: formatMonthLabel(monthKey),
      count: stats.count,
      overdueCount: stats.overdueCount,
      isPeak: maxMonthCount > 0 && stats.count === maxMonthCount,
      academicWindow: getAcademicWindowHint(monthKey),
    }));

  const maxWeekCount = Math.max(0, ...Array.from(weekMap.values()).map((v) => v.count));
  const peakWeeks: WeeklyDemandBucket[] = Array.from(weekMap.entries())
    .map(([weekKey, stats]) => ({
      weekKey,
      label: formatWeekRange(stats.weekStart),
      count: stats.count,
      isPeak: maxWeekCount > 0 && stats.count === maxWeekCount,
    }))
    .sort((a, b) => b.count - a.count || b.weekKey.localeCompare(a.weekKey))
    .slice(0, 5);

  const damageLogs: DamageLogEntry[] = filteredLoans
    .filter((l) => l.returnCondition === 'Damaged' || l.returnCondition === 'Missing Parts')
    .sort((a, b) => (b.returnedAt ?? b.checkedOutAt).localeCompare(a.returnedAt ?? a.checkedOutAt))
    .map((loan) => ({
      loan,
      item: equipment.find((e) => e.id === loan.equipmentId),
      borrower: users.find((u) => u.id === loan.borrowerId),
      checkedInBy: loan.checkedInById ? users.find((u) => u.id === loan.checkedInById) : undefined,
    }));

  const activeLoans = filteredLoans.filter((l) => l.status !== 'Returned').length;
  const overdueLoansList = filteredLoans.filter((l) => isLoanOverdueEvent(l, nowIso));
  const activeOverdueLoans = overdueLoansList.filter((l) => l.status !== 'Returned').length;
  const lateReturnedLoans = overdueLoansList.length - activeOverdueLoans;
  const itemsUnderRepair = filteredEquipment.filter((e) => e.status === 'Undergoing-repairs');

  return {
    filteredEquipment,
    filteredLoans,
    summary: {
      totalLoans: filteredLoans.length,
      activeLoans,
      overdueLoans: overdueLoansList.length,
      activeOverdueLoans,
      lateReturnedLoans,
      damagedOrMissingCount: damageLogs.length,
      inRepairCount: itemsUnderRepair.length,
      peakMonth: monthlyDemand.find((m) => m.isPeak) ?? null,
      peakWeek: peakWeeks[0] ?? null,
    },
    equipmentRows,
    monthlyDemand,
    peakWeeks,
    damageLogs,
    itemsUnderRepair,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * SRS R19: Generates an RFC-4180 CSV export of the currently filtered
 * equipment utilization and Finance Asset ID table.
 */
export function generateUtilizationCsv(rows: EquipmentUtilizationRow[]): string {
  const headers = [
    'Finance Asset ID',
    'Asset Tag',
    'Equipment Name',
    'Category',
    'Current Status',
    'Total Loans',
    'Active Loans',
    'Overdue Loans',
    'Damaged / Missing Returns',
    'Last Checked Out',
  ];

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) =>
      [
        row.item.financeAssetId,
        row.item.assetTag,
        row.item.name,
        row.item.category,
        row.item.status,
        row.totalLoans,
        row.activeLoans,
        row.overdueLoans,
        row.damagedOrMissingCount,
        row.lastCheckedOutAt ? formatDate(row.lastCheckedOutAt) : 'None in period',
      ]
        .map(escapeCsvCell)
        .join(','),
    ),
  ];

  return lines.join('\r\n');
}

export function downloadCsvFile(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
