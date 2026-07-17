import { useEffect } from 'react';
import AdminRulePanel from './AdminRulePanel.jsx';
import StaffIdManager from './StaffIdManager.jsx';
import { useData } from '../context/DataContext.jsx';

export default function AdminStaffPanel({ onCreateRule, onEditRule, onDeleteRule, onMoveRule }) {
  const { staffIds, staffRules, staffLoaded, loadStaffData, createStaffId, deleteStaffId } = useData();

  useEffect(() => {
    if (!staffLoaded) loadStaffData();
  }, [staffLoaded, loadStaffData]);

  const handleDeleteId = async (entry) => {
    if (!window.confirm(`Révoquer définitivement l'identifiant « ${entry.value} » ?`)) return;
    await deleteStaffId(entry.id);
  };

  return (
    <div className="flex-1 space-y-6">
      <div>
        <h2 className="mb-1 font-display text-xl tracking-tight text-white">RÈGLEMENT STAFF</h2>
        <p className="mb-5 text-xs text-muted">
          Section réservée à l'équipe, accessible uniquement avec un identifiant valide.
        </p>
        <StaffIdManager staffIds={staffIds} onCreate={createStaffId} onDelete={handleDeleteId} />
      </div>

      <AdminRulePanel
        title="CONTENU DU RÈGLEMENT STAFF"
        rules={staffRules}
        onCreate={onCreateRule}
        onEdit={onEditRule}
        onDelete={onDeleteRule}
        onMove={onMoveRule}
      />
    </div>
  );
}
