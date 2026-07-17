import { useEffect, useState } from 'react';
import AdminHeader from '../components/AdminHeader.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';
import AdminRulePanel from '../components/AdminRulePanel.jsx';
import AdminSettingsPanel from '../components/AdminSettingsPanel.jsx';
import AdminWikiPanel from '../components/AdminWikiPanel.jsx';
import AdminTeamPanel from '../components/AdminTeamPanel.jsx';
import AdminDataPanel from '../components/AdminDataPanel.jsx';
import AdminStaffPanel from '../components/AdminStaffPanel.jsx';
import AdminProposalsPanel from '../components/AdminProposalsPanel.jsx';
import CategoryFormModal from '../components/CategoryFormModal.jsx';
import RuleFormModal from '../components/RuleFormModal.jsx';
import SlideEditorModal from '../components/SlideEditorModal.jsx';
import TeamMemberFormModal from '../components/TeamMemberFormModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useData } from '../context/DataContext.jsx';

export default function AdminDashboard() {
  const {
    categories, rulesForCategory,
    createCategory, updateCategory, deleteCategory, reorderCategories,
    createRule, updateRule, deleteRule, reorderRules,
    slides, createSlide, updateSlide, deleteSlide, reorderSlides,
    teamMembers, createTeamMember, updateTeamMember, deleteTeamMember, reorderTeam,
    staffRules, createStaffRule, updateStaffRule, deleteStaffRule, reorderStaffRules,
    loading,
  } = useData();

  const [view, setView] = useState('category');
  const [activeId, setActiveId] = useState(null);
  const [categoryModal, setCategoryModal] = useState(null);
  const [ruleModal, setRuleModal]         = useState(null);
  const [slideModal, setSlideModal]       = useState(null);
  const [memberModal, setMemberModal]     = useState(null);
  const [staffRuleModal, setStaffRuleModal] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  useEffect(() => {
    if (!activeId && categories.length > 0) setActiveId(categories[0].id);
  }, [categories, activeId]);

  const activeCategory = categories.find(c => c.id === activeId) || null;
  const rules = activeCategory ? rulesForCategory(activeCategory.id) : [];

  const moveItem = (arr, id, dir) => {
    const sorted = [...arr];
    const i = sorted.findIndex(x => x.id === id);
    const j = dir === 'up' ? i - 1 : i + 1;
    if (j < 0 || j >= sorted.length) return null;
    [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
    return sorted.map(x => x.id);
  };

  const handleSelectCategory = (id) => { setActiveId(id); setView('category'); };
  const handleMoveCategory = async (id, dir) => { const ids = moveItem(categories, id, dir); if (ids) await reorderCategories(ids); };
  const handleCategorySubmit = async (p) => {
    if (categoryModal === 'create') { const c = await createCategory(p); setActiveId(c.id); }
    else await updateCategory(categoryModal.id, p);
  };

  const handleMoveRule = async (id, dir) => { const ids = moveItem(rules, id, dir); if (ids) await reorderRules(ids); };
  const handleRuleSubmit = async (p) => {
    if (ruleModal === 'create') await createRule({ ...p, categoryId: activeCategory.id });
    else await updateRule(ruleModal.id, p);
  };

  const handleMoveSlide = async (id, dir) => { const ids = moveItem(slides, id, dir); if (ids) await reorderSlides(ids); };
  const handleSlideSubmit = async (p) => {
    if (slideModal === 'create') await createSlide(p);
    else await updateSlide(slideModal.id, p);
  };

  const handleMoveMember = async (id, dir) => { const ids = moveItem(teamMembers, id, dir); if (ids) await reorderTeam(ids); };
  const handleMemberSubmit = async (p) => {
    if (memberModal === 'create') await createTeamMember(p);
    else await updateTeamMember(memberModal.id, p);
  };

  const handleMoveStaffRule = async (id, dir) => { const ids = moveItem(staffRules, id, dir); if (ids) await reorderStaffRules(ids); };
  const handleStaffRuleSubmit = async (p) => {
    if (staffRuleModal === 'create') await createStaffRule(p);
    else await updateStaffRule(staffRuleModal.id, p);
  };

  const handleDeleteConfirmed = async () => {
    const { type, item } = confirmTarget;
    if (type === 'category') { await deleteCategory(item.id); if (activeId === item.id) setActiveId(null); }
    else if (type === 'rule') await deleteRule(item.id);
    else if (type === 'slide') await deleteSlide(item.id);
    else if (type === 'member') await deleteTeamMember(item.id);
    else if (type === 'staffRule') await deleteStaffRule(item.id);
    setConfirmTarget(null);
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-ink">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
    </div>
  );

  const CONFIRM_MESSAGES = {
    category: item => `L'onglet « ${item.label} » et tous ses règlements seront supprimés définitivement.`,
    rule: item => `Le règlement « ${item.title} » sera supprimé définitivement.`,
    slide: item => `La diapo « ${item.title || 'sans titre'} » sera supprimée définitivement.`,
    member: item => `Le membre « ${item.name} » sera supprimé définitivement.`,
    staffRule: item => `Le règlement « ${item.title} » sera supprimé définitivement.`,
  };
  const CONFIRM_TITLES = { category: "Supprimer l'onglet", rule: 'Supprimer le règlement', slide: 'Supprimer la diapo', member: 'Supprimer le membre', staffRule: 'Supprimer le règlement staff' };

  return (
    <div className="min-h-screen bg-ink">
      <AdminHeader />
      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-8 sm:flex-row">
        <AdminSidebar categories={categories} activeId={activeId} view={view} onViewChange={setView}
          onSelect={handleSelectCategory}
          onCreate={() => setCategoryModal('create')}
          onEdit={c => setCategoryModal(c)}
          onDelete={c => setConfirmTarget({ type: 'category', item: c })}
          onMove={handleMoveCategory} />

        {view === 'settings'   && <AdminSettingsPanel />}
        {view === 'wiki'       && <AdminWikiPanel slides={slides} onCreate={() => setSlideModal('create')} onEdit={s => setSlideModal(s)} onDelete={s => setConfirmTarget({ type: 'slide', item: s })} onMove={handleMoveSlide} />}
        {view === 'team'       && <AdminTeamPanel members={teamMembers} onCreate={() => setMemberModal('create')} onEdit={m => setMemberModal(m)} onDelete={m => setConfirmTarget({ type: 'member', item: m })} onMove={handleMoveMember} />}
        {view === 'staff'      && <AdminStaffPanel onCreateRule={() => setStaffRuleModal('create')} onEditRule={r => setStaffRuleModal(r)} onDeleteRule={r => setConfirmTarget({ type: 'staffRule', item: r })} onMoveRule={handleMoveStaffRule} />}
        {view === 'proposals'  && <AdminProposalsPanel />}
        {view === 'data'       && <AdminDataPanel />}
        {view === 'category'   && <AdminRulePanel category={activeCategory} rules={rules} onCreate={() => setRuleModal('create')} onEdit={r => setRuleModal(r)} onDelete={r => setConfirmTarget({ type: 'rule', item: r })} onMove={handleMoveRule} />}
      </main>

      {categoryModal  && <CategoryFormModal initial={categoryModal === 'create' ? null : categoryModal} onClose={() => setCategoryModal(null)} onSubmit={handleCategorySubmit} />}
      {ruleModal      && <RuleFormModal initial={ruleModal === 'create' ? null : ruleModal} onClose={() => setRuleModal(null)} onSubmit={handleRuleSubmit} />}
      {slideModal     && <SlideEditorModal initial={slideModal === 'create' ? null : slideModal} onClose={() => setSlideModal(null)} onSubmit={handleSlideSubmit} />}
      {memberModal    && <TeamMemberFormModal initial={memberModal === 'create' ? null : memberModal} onClose={() => setMemberModal(null)} onSubmit={handleMemberSubmit} />}
      {staffRuleModal && <RuleFormModal initial={staffRuleModal === 'create' ? null : staffRuleModal} onClose={() => setStaffRuleModal(null)} onSubmit={handleStaffRuleSubmit} />}
      {confirmTarget  && <ConfirmModal title={CONFIRM_TITLES[confirmTarget.type]} message={CONFIRM_MESSAGES[confirmTarget.type]?.(confirmTarget.item)} onClose={() => setConfirmTarget(null)} onConfirm={handleDeleteConfirmed} />}
    </div>
  );
}
