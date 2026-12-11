import { useState, type FormEvent } from 'react';
import { Check, Landmark } from 'lucide-react';
import { AlertBanner, Button, FormField, Modal } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';
import type { EquipmentItem } from '../../types/domain';
import { canAccessReportsAndFinance, validateFinanceAssetId } from '../../utils/permissions';

interface FinanceAssetIdModalProps {
  item: EquipmentItem | null;
  onClose: () => void;
  onSaved?: (item: EquipmentItem, newFinanceAssetId: string) => void;
}

/**
 * SRS R17 & R20: Official University Finance Asset ID mapping modal.
 * Restricted exclusively to Makerspace Manager and Finance Staff roles.
 */
export function FinanceAssetIdModal({ item, onClose, onSaved }: FinanceAssetIdModalProps) {
  const { currentUser, equipment, updateEquipmentFinanceAssetId } = useMakerLoan();
  const [draftValue, setDraftValue] = useState(item?.financeAssetId ?? '');
  const [error, setError] = useState<string | null>(null);

  const authorized = canAccessReportsAndFinance(currentUser);

  if (!item) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!authorized) {
      setError('Only Makerspace Manager or Finance Staff can edit Finance Asset IDs.');
      return;
    }

    const validationError = validateFinanceAssetId(draftValue, equipment, item.id);
    if (validationError) {
      setError(validationError);
      return;
    }

    const normalized = draftValue.trim().toUpperCase();
    updateEquipmentFinanceAssetId(item.id, normalized);
    onSaved?.(item, normalized);
    onClose();
  };

  return (
    <Modal
      open={Boolean(item)}
      title="Edit University Finance Asset ID"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="finance-asset-id-form"
            variant="primary"
            size="sm"
            disabled={!authorized}
          >
            <Check size={14} aria-hidden="true" />
            <span>Save Mapping</span>
          </Button>
        </>
      }
    >
      <form id="finance-asset-id-form" className="stack" onSubmit={handleSubmit}>
        <AlertBanner variant="info" title={`${item.name} (${item.assetTag})`}>
          Map this Makerspace item to its official University Finance Asset Registry identifier.
        </AlertBanner>

        {!authorized && (
          <AlertBanner variant="danger" title="Access Restricted">
            Only Makerspace Manager and Finance Staff accounts are permitted to edit Finance Asset
            ID mappings.
          </AlertBanner>
        )}

        <FormField
          label="University Finance Asset ID"
          htmlFor="finance-asset-id-input"
          hint="Expected format: FIN-UNI-XXXX (must be unique across inventory)."
          error={error ?? undefined}
        >
          <div className="input-with-icon">
            <Landmark size={15} aria-hidden="true" className="input-icon" />
            <input
              id="finance-asset-id-input"
              type="text"
              className="input input--padded-left"
              placeholder="FIN-UNI-1042"
              value={draftValue}
              disabled={!authorized}
              onChange={(e) => {
                setDraftValue(e.target.value);
                if (error) setError(null);
              }}
            />
          </div>
        </FormField>
      </form>
    </Modal>
  );
}
