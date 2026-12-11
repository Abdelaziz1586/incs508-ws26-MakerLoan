import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Landmark,
  Pencil,
  Search,
  Wrench,
} from 'lucide-react';
import { ROUTES } from '../../app/routes';
import {
  AlertBanner,
  Button,
  Card,
  FormField,
  PageHeader,
  StatusBadge,
} from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import { ROLE_LABELS, type EquipmentItem } from '../../types/domain';
import { buildUtilizationReport } from '../../utils/reports';
import { FinanceAssetIdModal } from './FinanceAssetIdModal';
import { ReportsAccessGuard } from './ReportsAccessGuard';

/**
 * FEATURE F6 — Manager Dashboard & University Finance Asset Registry (R16, R17, R20)
 */
export function ManagerDashboardPage() {
  const { currentUser, equipment, loans, users, simulatedNow } = useMakerLoan();
  const [assetSearch, setAssetSearch] = useState('');
  const [editingItem, setEditingItem] = useState<EquipmentItem | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const overview = useMemo(
    () =>
      buildUtilizationReport({
        equipment,
        loans,
        users,
        filters: {
          semester: 'all',
          startDate: '',
          endDate: '',
          category: 'all',
        },
        nowIso: simulatedNow,
      }),
    [equipment, loans, users, simulatedNow],
  );

  const filteredAssets = useMemo(() => {
    const q = assetSearch.trim().toLowerCase();
    if (!q) return equipment;
    return equipment.filter((item) =>
      `${item.financeAssetId} ${item.assetTag} ${item.name} ${item.category} ${item.location}`
        .toLowerCase()
        .includes(q),
    );
  }, [equipment, assetSearch]);

  const mappedAssetCount = equipment.filter((e) => e.financeAssetId.trim() !== '').length;

  return (
    <ReportsAccessGuard
      title="Manager Dashboard"
      subtitle="Makerspace utilization overview and official University Finance Asset Registry."
    >
      <div className="stack-lg">
        <PageHeader
          title="Manager Dashboard"
          subtitle={
            currentUser
              ? `${currentUser.name} • ${ROLE_LABELS[currentUser.role]} • ${currentUser.department}`
              : 'Makerspace operations & finance asset tracking.'
          }
          actions={
            <Link to={ROUTES.utilizationReports}>
              <Button variant="primary">
                <BarChart3 size={16} aria-hidden="true" />
                <span>Open Utilization Reports</span>
              </Button>
            </Link>
          }
        />

        {saveNotice && (
          <AlertBanner variant="success" title="Finance Asset Registry Updated">
            {saveNotice}
          </AlertBanner>
        )}

        <div className="grid-4">
          <Card>
            <div className="kpi-card">
              <span className="kpi-label">Finance-Mapped Assets</span>
              <span className="kpi-value">
                {mappedAssetCount} / {equipment.length}
              </span>
              <span className="kpi-meta">100% linked to University Registry</span>
            </div>
          </Card>

          <Card>
            <div className="kpi-card">
              <span className="kpi-label">Total Recorded Loans</span>
              <span className="kpi-value">{overview.summary.totalLoans}</span>
              <span className="kpi-meta">{overview.summary.activeLoans} currently checked out</span>
            </div>
          </Card>

          <Card>
            <div className="kpi-card">
              <span className="kpi-label">Total Overdue Incidents</span>
              <span className="kpi-value kpi-value--danger">{overview.summary.overdueLoans}</span>
              <span className="kpi-meta">
                {overview.summary.activeOverdueLoans} currently overdue
              </span>
            </div>
          </Card>

          <Card>
            <div className="kpi-card">
              <span className="kpi-label">Damaged / Missing Logs</span>
              <span className="kpi-value kpi-value--warning">
                {overview.summary.damagedOrMissingCount}
              </span>
              <span className="kpi-meta">
                {overview.summary.inRepairCount} item(s) currently in repair
              </span>
            </div>
          </Card>
        </div>

        <div className="grid-2">
          <Card
            title="End-of-Semester Utilization Reports"
            headerAction={
              <span className="badge badge-checked-out">
                <BarChart3 size={12} aria-hidden="true" />
                <span>Live Analytics</span>
              </span>
            }
            footer={
              <div className="row-between">
                <span className="text-xs text-muted">
                  Filter by semester, date range, and category • Export CSV & PDF
                </span>
                <Link to={ROUTES.utilizationReports}>
                  <Button variant="primary" size="sm">
                    <span>View Utilization Reports</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            }
          >
            <div className="stack-sm text-sm">
              <p className="text-muted">
                Review live per-item loan counts, peak demand periods, overdue metrics, and
                damaged/missing parts logs for semester budgeting and audits.
              </p>
              {overview.summary.peakMonth && (
                <div className="report-callout">
                  <strong>Current Peak Demand Window:</strong> {overview.summary.peakMonth.label} (
                  {overview.summary.peakMonth.count} loans
                  {overview.summary.peakMonth.academicWindow
                    ? ` — ${overview.summary.peakMonth.academicWindow}`
                    : ''}
                  )
                </div>
              )}
            </div>
          </Card>

          <Card
            title="Maintenance & Repair Snapshot"
            headerAction={
              <span className="badge badge-repairs">
                <Wrench size={12} aria-hidden="true" />
                <span>{overview.itemsUnderRepair.length} In Repair</span>
              </span>
            }
            footer={
              <div className="row-between">
                <span className="text-xs text-muted">
                  Status updates automatically from Loan Desk check-in conditions
                </span>
                <Link to={ROUTES.catalogue}>
                  <Button variant="secondary" size="sm">
                    Browse Catalogue
                  </Button>
                </Link>
              </div>
            }
          >
            {overview.itemsUnderRepair.length === 0 ? (
              <p className="text-sm text-muted">
                All equipment items are currently operational with none awaiting repair.
              </p>
            ) : (
              <div className="stack-sm">
                {overview.itemsUnderRepair.map((item) => (
                  <div key={item.id} className="row-between text-sm">
                    <div>
                      <Link to={ROUTES.equipmentDetailPath(item.id)} className="link-strong">
                        {item.name}
                      </Link>{' '}
                      <span className="text-muted">
                        ({item.assetTag} • <code>{item.financeAssetId}</code>)
                      </span>
                    </div>
                    <StatusBadge value={item.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <Card
          title="University Finance Asset ID Mapping Registry"
          headerAction={
            <span className="badge badge-neutral">
              <Landmark size={12} aria-hidden="true" />
              <span>{equipment.length} Equipment Records</span>
            </span>
          }
        >
          <div className="stack">
            <div className="row-between">
              <p className="text-sm text-muted">
                Every Makerspace item is linked to its official University Finance Asset ID. Click{' '}
                <strong>Edit Asset ID</strong> to update a mapping.
              </p>
              <div className="search-field-compact">
                <FormField label="Search Asset Registry" htmlFor="asset-registry-search">
                  <div className="input-with-icon">
                    <Search size={15} aria-hidden="true" className="input-icon" />
                    <input
                      id="asset-registry-search"
                      type="search"
                      className="input input--padded-left"
                      placeholder="FIN-UNI, tag, or name..."
                      value={assetSearch}
                      onChange={(e) => setAssetSearch(e.target.value)}
                    />
                  </div>
                </FormField>
              </div>
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Finance Asset ID</th>
                    <th>Asset Tag</th>
                    <th>Equipment Item</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssets.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <code>{item.financeAssetId}</code>
                      </td>
                      <td>{item.assetTag}</td>
                      <td>
                        <Link to={ROUTES.equipmentDetailPath(item.id)} className="link-strong">
                          {item.name}
                        </Link>
                      </td>
                      <td>{item.category}</td>
                      <td>
                        <StatusBadge value={item.status} />
                      </td>
                      <td>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setSaveNotice(null);
                            setEditingItem(item);
                          }}
                        >
                          <Pencil size={13} aria-hidden="true" />
                          <span>Edit Asset ID</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>

        <FinanceAssetIdModal
          key={editingItem ? `${editingItem.id}-${editingItem.financeAssetId}` : 'closed'}
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSaved={(item, newId) => {
            setSaveNotice(`Updated ${item.name} (${item.assetTag}) to Finance Asset ID ${newId}.`);
          }}
        />
      </div>
    </ReportsAccessGuard>
  );
}
