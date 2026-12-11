import { Button, Card, EmptyState } from '../../components/ui';
import { useMakerLoan } from '../../context/useMakerLoan';

export function RepairsPanel() {
  const { equipment, setEquipment } = useMakerLoan();
  const inRepair = equipment.filter((e) => e.status === 'Undergoing-repairs');

  const markRepaired = (id: string) => {
    setEquipment((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'Available' } : e)));
  };

  return (
    <Card title="Items under repair">
      {inRepair.length === 0 ? (
        <EmptyState
          title="Nothing under repair"
          description="Damaged items sent to repair appear here."
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Asset tag</th>
                <th>Location</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {inRepair.map((e) => (
                <tr key={e.id}>
                  <td>{e.name}</td>
                  <td>{e.assetTag}</td>
                  <td>{e.location}</td>
                  <td>
                    <Button size="sm" variant="secondary" onClick={() => markRepaired(e.id)}>
                      Mark repaired
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
