import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarRange,
  Download,
  FilterX,
  Pencil,
  Printer,
  TrendingUp,
} from 'lucide-react';
import { ROUTES } from '../../app/routes';
import {
  AlertBanner,
  Button,
  Card,
  EmptyState,
  FormField,
  PageHeader,
  StatusBadge,
} from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import {
  EQUIPMENT_CATEGORIES,
  ROLE_LABELS,
  type EquipmentCategory,
  type EquipmentItem,
} from '../../types/domain';
import { formatDate, formatDateTime } from '../../utils/dates';
import {
  SEMESTER_OPTIONS,
  buildUtilizationReport,
  describeActiveFilters,
  downloadCsvFile,
  generateUtilizationCsv,
  type ReportFilterState,
  type SemesterKey,
} from '../../utils/reports';
import { FinanceAssetIdModal } from './FinanceAssetIdModal';
import { ReportsAccessGuard } from './ReportsAccessGuard';

const DEFAULT_FILTERS: ReportFilterState = {
  semester: 'all',
  startDate: '',
  endDate: '',
  category: 'all',
};

/**
 * FEATURE F6 — End-of-Semester Utilization Reports (R16, R17, R18, R19, R20)
 */
export function UtilizationReportsPage() {
  const { currentUser, equipment, loans, users, simulatedNow } = useMakerLoan();

  const [filters, setFilters] = useState<ReportFilterState>(DEFAULT_FILTERS);
  const [editingItem, setEditingItem] = useState<EquipmentItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const hasInvalidDateRange = Boolean(
    filters.startDate && filters.endDate && filters.startDate > filters.endDate,
  );

  const report = useMemo(
    () =>
      buildUtilizationReport({
        equipment,
        loans,
        users,
        filters,
        nowIso: simulatedNow,
      }),
    [equipment, loans, users, filters, simulatedNow],
  );

  const hasActiveFilters =
    filters.semester !== 'all' ||
    filters.startDate !== '' ||
    filters.endDate !== '' ||
    filters.category !== 'all';

  const filterSummary = describeActiveFilters(filters);

  const maxMonthlyCount = Math.max(1, ...report.monthlyDemand.map((m) => m.count));

  const handleSemesterChange = (semester: SemesterKey) => {
    setFeedback(null);
    setFilters((prev) => ({
      ...prev,
      semester,
    }));
  };

  const handleResetFilters = () => {
    setFeedback(null);
    setFilters(DEFAULT_FILTERS);
  };

  const handleExportCsv = () => {
    const csv = generateUtilizationCsv(report.equipmentRows);
    const dateStamp = simulatedNow.slice(0, 10);
    const semSlug = filters.semester.replace('_', '-');
    const filename = `makerloan-utilization-report-${semSlug}-${dateStamp}.csv`;
    downloadCsvFile(csv, filename);
    setFeedback(
      `Exported ${report.equipmentRows.length} equipment record(s) (${report.summary.totalLoans} filtered loans) to ${filename}.`,
    );
  };

  const handleExportPdf = () => {
    setFeedback(null);
    window.print();
  };

  return (
    <ReportsAccessGuard
      title="Utilization Reports"
      subtitle="End-of-semester equipment utilization, peak demand, overdue counts, damaged logs, and Finance Asset IDs."
    >
      <div className="stack-lg">
        {/* Print-only header for clean Export PDF output (R19) */}
        <section className="print-only print-report-header">
          <h1>MakerLoan — End-of-Semester Utilization &amp; Asset Report</h1>
          <p>
            <strong>Report Scope:</strong> {filterSummary}
          </p>
          <p>
            <strong>Generated:</strong> {formatDateTime(simulatedNow)}
            {currentUser
              ? ` • Prepared by ${currentUser.name} (${ROLE_LABELS[currentUser.role]})`
              : ''}
          </p>
        </section>

        <div className="no-print">
          <PageHeader
            title="Utilization Reports"
            subtitle="Live end-of-semester equipment utilization, peak demand windows, overdue counts, damaged logs, and official Finance Asset IDs."
            actions={
              <>
                <Link to={ROUTES.managerDashboard}>
                  <Button variant="secondary" size="sm">
                    <ArrowLeft size={14} aria-hidden="true" />
                    <span>Manager Dashboard</span>
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleExportCsv}
                  disabled={hasInvalidDateRange}
                >
                  <Download size={14} aria-hidden="true" />
                  <span>Export CSV</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleExportPdf}
                  disabled={hasInvalidDateRange}
                >
                  <Printer size={14} aria-hidden="true" />
                  <span>Export PDF</span>
                </Button>
              </>
            }
          />
        </div>

        {feedback && (
          <div className="no-print">
            <AlertBanner variant="success" title="Report Action Completed">
              {feedback}
            </AlertBanner>
          </div>
        )}

        {/* SRS R18: Filter Bar */}
        <div className="no-print">
          <Card title="Report Filters">
            <div className="stack">
              <div className="filter-grid">
                <FormField label="Semester" htmlFor="report-semester">
                  <select
                    id="report-semester"
                    className="select"
                    value={filters.semester}
                    onChange={(e) => handleSemesterChange(e.target.value as SemesterKey)}
                  >
                    {SEMESTER_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Start Date" htmlFor="report-start-date">
                  <input
                    id="report-start-date"
                    type="date"
                    className="input"
                    value={filters.startDate}
                    onChange={(e) => {
                      setFeedback(null);
                      setFilters((prev) => ({ ...prev, startDate: e.target.value }));
                    }}
                  />
                </FormField>

                <FormField label="End Date" htmlFor="report-end-date">
                  <input
                    id="report-end-date"
                    type="date"
                    className="input"
                    value={filters.endDate}
                    onChange={(e) => {
                      setFeedback(null);
                      setFilters((prev) => ({ ...prev, endDate: e.target.value }));
                    }}
                  />
                </FormField>

                <FormField label="Equipment Category" htmlFor="report-category">
                  <select
                    id="report-category"
                    className="select"
                    value={filters.category}
                    onChange={(e) => {
                      setFeedback(null);
                      setFilters((prev) => ({
                        ...prev,
                        category: e.target.value as 'all' | EquipmentCategory,
                      }));
                    }}
                  >
                    <option value="all">All Categories</option>
                    {EQUIPMENT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              {hasInvalidDateRange && (
                <AlertBanner variant="warning" title="Invalid Date Range">
                  Start date cannot be later than end date. Adjust the date range or reset filters.
                </AlertBanner>
              )}

              <div className="row-between">
                <span className="row text-sm text-muted">
                  <CalendarRange size={15} aria-hidden="true" />
                  <span>
                    Active scope: <strong>{filterSummary}</strong> ({report.summary.totalLoans}{' '}
                    loan(s) across {report.equipmentRows.length} item(s))
                  </span>
                </span>

                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                    <FilterX size={14} aria-hidden="true" />
                    <span>Reset Filters</span>
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* SRS R16: Summary KPI Cards */}
        <div className="grid-4 print-avoid-break">
          <Card>
            <div className="kpi-card">
              <span className="kpi-label">Total Loans</span>
              <span className="kpi-value">{report.summary.totalLoans}</span>
              <span className="kpi-meta">
                {report.summary.activeLoans} active •{' '}
                {report.summary.totalLoans - report.summary.activeLoans} returned
              </span>
            </div>
          </Card>

          <Card>
            <div className="kpi-card">
              <span className="kpi-label">Peak Demand Period</span>
              <span className="kpi-value kpi-value--compact">
                {report.summary.peakMonth ? report.summary.peakMonth.label : 'No loans'}
              </span>
              <span className="kpi-meta">
                {report.summary.peakMonth
                  ? `${report.summary.peakMonth.count} loan(s)${
                      report.summary.peakMonth.academicWindow
                        ? ` • ${report.summary.peakMonth.academicWindow}`
                        : ''
                    }`
                  : 'Adjust filters to view demand'}
              </span>
            </div>
          </Card>

          <Card>
            <div className="kpi-card">
              <span className="kpi-label">Total Overdue Loans</span>
              <span className="kpi-value kpi-value--danger">{report.summary.overdueLoans}</span>
              <span className="kpi-meta">
                {report.summary.activeOverdueLoans} active overdue •{' '}
                {report.summary.lateReturnedLoans} returned late
              </span>
            </div>
          </Card>

          <Card>
            <div className="kpi-card">
              <span className="kpi-label">Damaged / Missing Parts</span>
              <span className="kpi-value kpi-value--warning">
                {report.summary.damagedOrMissingCount}
              </span>
              <span className="kpi-meta">
                {report.summary.inRepairCount} item(s) currently undergoing repairs
              </span>
            </div>
          </Card>
        </div>

        {/* SRS R16: Peak Demand Periods */}
        <div className="grid-2 print-avoid-break">
          <Card
            title="Monthly Demand & Peak Periods"
            headerAction={
              <span className="badge badge-checked-out">
                <TrendingUp size={12} aria-hidden="true" />
                <span>{report.monthlyDemand.length} Month(s)</span>
              </span>
            }
          >
            {report.monthlyDemand.length === 0 ? (
              <EmptyState
                title="No loan activity in this period"
                description="Try broadening the semester, date range, or category filter."
              />
            ) : (
              <div className="stack-sm">
                {report.monthlyDemand.map((bucket) => {
                  const pct = Math.max(8, Math.round((bucket.count / maxMonthlyCount) * 100));
                  return (
                    <div key={bucket.monthKey} className="demand-row">
                      <div className="row-between text-sm">
                        <div className="row-wrap">
                          <strong>{bucket.label}</strong>
                          {bucket.isPeak && <span className="badge badge-reserved">Peak Demand</span>}
                          {bucket.academicWindow && (
                            <span className="text-xs text-muted">{bucket.academicWindow}</span>
                          )}
                        </div>
                        <span className="text-xs text-muted">
                          <strong>{bucket.count}</strong> loan{bucket.count === 1 ? '' : 's'}
                          {bucket.overdueCount > 0 ? ` (${bucket.overdueCount} overdue)` : ''}
                        </span>
                      </div>
                      <div className="demand-bar-track" aria-hidden="true">
                        <div
                          className={`demand-bar-fill ${bucket.isPeak ? 'demand-bar-fill--peak' : ''}`.trim()}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card title="Busiest Weekly Demand Windows">
            {report.peakWeeks.length === 0 ? (
              <EmptyState
                title="No weekly windows to display"
                description="Loans recorded in the selected filter range will appear here."
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Week Window</th>
                      <th>Loans</th>
                      <th>Demand Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.peakWeeks.map((week) => (
                      <tr key={week.weekKey}>
                        <td>{week.label}</td>
                        <td>
                          <strong>{week.count}</strong>
                        </td>
                        <td>
                          {week.isPeak ? (
                            <span className="badge badge-reserved">Peak Week</span>
                          ) : (
                            <span className="badge badge-neutral">Active</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* SRS R16 & R17: Total Loans per Equipment Item + Finance Asset ID Table */}
        <Card
          title="Equipment Utilization & University Finance Asset IDs"
          headerAction={
            <span className="text-xs text-muted">
              Sorted by total loans • Live synced with Loan Desk
            </span>
          }
        >
          {report.equipmentRows.length === 0 ? (
            <EmptyState
              title="No equipment matches this category"
              description="Reset filters to view all MakerSpace inventory."
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Finance Asset ID</th>
                    <th>Equipment Item</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Total Loans</th>
                    <th>Overdue</th>
                    <th>Damaged / Missing</th>
                    <th>Last Checked Out</th>
                    <th className="no-print">Asset Mapping</th>
                  </tr>
                </thead>
                <tbody>
                  {report.equipmentRows.map((row) => (
                    <tr key={row.item.id}>
                      <td>
                        <code>{row.item.financeAssetId}</code>
                      </td>
                      <td>
                        <div className="stack-xs">
                          <Link to={ROUTES.equipmentDetailPath(row.item.id)} className="link-strong">
                            {row.item.name}
                          </Link>
                          <span className="text-xs text-muted">{row.item.assetTag}</span>
                        </div>
                      </td>
                      <td>{row.item.category}</td>
                      <td>
                        <StatusBadge value={row.item.status} />
                      </td>
                      <td>
                        <strong>{row.totalLoans}</strong>
                      </td>
                      <td>
                        {row.overdueLoans > 0 ? (
                          <span className="badge badge-overdue">{row.overdueLoans}</span>
                        ) : (
                          <span className="text-muted">0</span>
                        )}
                      </td>
                      <td>
                        {row.damagedOrMissingCount > 0 ? (
                          <span className="badge badge-repairs">{row.damagedOrMissingCount}</span>
                        ) : (
                          <span className="text-muted">0</span>
                        )}
                      </td>
                      <td>
                        {row.lastCheckedOutAt ? (
                          formatDate(row.lastCheckedOutAt)
                        ) : (
                          <span className="text-muted">None in period</span>
                        )}
                      </td>
                      <td className="no-print">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setFeedback(null);
                            setEditingItem(row.item);
                          }}
                        >
                          <Pencil size={13} aria-hidden="true" />
                          <span>Edit ID</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* SRS R16: Damaged / Missing Parts Item Log */}
        <Card
          title="Damaged & Missing Parts Item Log"
          headerAction={
            <span className="badge badge-repairs">
              {report.damageLogs.length} Incident{report.damageLogs.length === 1 ? '' : 's'}
            </span>
          }
        >
          <div className="stack">
            {report.itemsUnderRepair.length > 0 && (
              <AlertBanner variant="warning" title="Currently Undergoing Repairs">
                {report.itemsUnderRepair
                  .map((item) => `${item.name} (${item.assetTag} / ${item.financeAssetId})`)
                  .join(', ')}
              </AlertBanner>
            )}

            {report.damageLogs.length === 0 ? (
              <EmptyState
                title="No damaged or missing parts incidents in this period"
                description="Items checked in with Damaged or Missing Parts conditions at the Loan Desk appear here automatically."
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Return Date</th>
                      <th>Finance Asset ID</th>
                      <th>Equipment Item</th>
                      <th>Borrower</th>
                      <th>Condition</th>
                      <th>Condition Notes</th>
                      <th>Checked In By</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.damageLogs.map(({ loan, item, borrower, checkedInBy }) => (
                      <tr key={loan.id}>
                        <td>{loan.returnedAt ? formatDate(loan.returnedAt) : '—'}</td>
                        <td>
                          <code>{item?.financeAssetId ?? '—'}</code>
                        </td>
                        <td>
                          {item ? (
                            <Link to={ROUTES.equipmentDetailPath(item.id)} className="link-strong">
                              {item.name}
                            </Link>
                          ) : (
                            loan.equipmentId
                          )}{' '}
                          {item && <span className="text-xs text-muted">({item.assetTag})</span>}
                        </td>
                        <td>
                          {borrower?.name ?? loan.borrowerId}
                          {borrower && (
                            <span className="text-xs text-muted"> ({borrower.universityId})</span>
                          )}
                        </td>
                        <td>
                          {loan.returnCondition ? (
                            <StatusBadge value={loan.returnCondition} />
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>{loan.conditionNotes ?? 'No notes recorded.'}</td>
                        <td>{checkedInBy?.name ?? 'Loan Desk'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Card>

        <FinanceAssetIdModal
          key={editingItem ? `${editingItem.id}-${editingItem.financeAssetId}` : 'closed'}
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSaved={(item, newId) => {
            setFeedback(
              `Mapped ${item.name} (${item.assetTag}) to official Finance Asset ID ${newId}.`,
            );
          }}
        />
      </div>
    </ReportsAccessGuard>
  );
}
