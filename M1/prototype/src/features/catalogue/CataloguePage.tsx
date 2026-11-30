import { useMemo, useState } from 'react';
import { FilterX, Search } from 'lucide-react';
import {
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
  type EquipmentCategory,
  type EquipmentStatus,
  type TakeHomePolicy,
} from '../../types/domain';
import { hasActiveSafetyClearance } from '../../utils/eligibility';
import { EquipmentCard } from './EquipmentCard';

const ALL_STATUSES: EquipmentStatus[] = [
  'Available',
  'Reserved',
  'Checked-out',
  'Undergoing-repairs',
];

/**
 * OWNER: Youssef
 * FEATURE: F1 — Equipment Catalogue & Live Availability (R01, R02, R03, R12)
 */
export function CataloguePage() {
  const { equipment, clearances, currentUser } = useMakerLoan();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | EquipmentCategory>('all');
  const [selectedPolicy, setSelectedPolicy] = useState<'all' | TakeHomePolicy>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | EquipmentStatus>('all');

  const statusCounts = useMemo(() => {
    const counts: Record<EquipmentStatus, number> = {
      Available: 0,
      Reserved: 0,
      'Checked-out': 0,
      'Undergoing-repairs': 0,
    };
    for (const item of equipment) {
      counts[item.status] += 1;
    }
    return counts;
  }, [equipment]);

  const filteredEquipment = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return equipment.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedPolicy !== 'all' && item.takeHomePolicy !== selectedPolicy) return false;
      if (selectedStatus !== 'all' && item.status !== selectedStatus) return false;

      if (query) {
        const searchable =
          `${item.name} ${item.assetTag} ${item.category} ${item.location} ${item.description}`.toLowerCase();
        if (!searchable.includes(query)) return false;
      }

      return true;
    });
  }, [equipment, searchQuery, selectedCategory, selectedPolicy, selectedStatus]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedPolicy !== 'all' ||
    selectedStatus !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedPolicy('all');
    setSelectedStatus('all');
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="Equipment Catalogue"
        subtitle="Check live equipment availability, take-home policies, and safety requirements before visiting the desk."
        actions={
          <div className="row-wrap" style={{ gap: 'var(--space-2)' }}>
            {ALL_STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: 0 }}
                onClick={() =>
                  setSelectedStatus((prev) => (prev === status ? 'all' : status))
                }
                title={`Filter by ${status}`}
              >
                <StatusBadge value={status} />
                <span className="text-xs text-muted" style={{ marginLeft: '0.2rem' }}>
                  ({statusCounts[status]})
                </span>
              </button>
            ))}
          </div>
        }
      />

      <Card>
        <div className="stack">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
              gap: 'var(--space-3)',
            }}
          >
            <FormField label="Search Equipment" htmlFor="catalogue-search">
              <div style={{ position: 'relative' }}>
                <Search
                  size={15}
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-subtle)',
                  }}
                />
                <input
                  id="catalogue-search"
                  type="search"
                  className="input"
                  style={{ paddingLeft: '2rem' }}
                  placeholder="Name, tag, or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </FormField>

            <FormField label="Equipment Type" htmlFor="filter-category">
              <select
                id="filter-category"
                className="select"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value as 'all' | EquipmentCategory)
                }
              >
                <option value="all">All Categories</option>
                {EQUIPMENT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Take-Home Policy" htmlFor="filter-policy">
              <select
                id="filter-policy"
                className="select"
                value={selectedPolicy}
                onChange={(e) =>
                  setSelectedPolicy(e.target.value as 'all' | TakeHomePolicy)
                }
              >
                <option value="all">All Policies</option>
                <option value="Take-Home">Take-Home</option>
                <option value="Maker-Space Only">Maker-Space Only</option>
              </select>
            </FormField>

            <FormField label="Availability Status" htmlFor="filter-status">
              <select
                id="filter-status"
                className="select"
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(e.target.value as 'all' | EquipmentStatus)
                }
              >
                <option value="all">All Statuses</option>
                <option value="Available">Available Only</option>
                <option value="Reserved">Reserved</option>
                <option value="Checked-out">Checked-out</option>
                <option value="Undergoing-repairs">Undergoing-repairs</option>
              </select>
            </FormField>
          </div>

          <div className="row-between">
            <span className="text-sm text-muted">
              Showing <strong>{filteredEquipment.length}</strong> of{' '}
              <strong>{equipment.length}</strong> items
            </span>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <FilterX size={14} aria-hidden="true" />
                <span>Clear Filters</span>
              </Button>
            )}
          </div>
        </div>
      </Card>

      {filteredEquipment.length === 0 ? (
        <EmptyState
          title="No equipment matches these filters"
          description="Try clearing or broadening your category, policy, or availability filters."
          action={
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="catalogue-grid">
          {filteredEquipment.map((item) => {
            const cleared = currentUser
              ? hasActiveSafetyClearance(clearances, currentUser.id, item.category)
              : false;

            return (
              <EquipmentCard
                key={item.id}
                item={item}
                isSignedIn={Boolean(currentUser)}
                hasSafetyClearance={cleared}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
