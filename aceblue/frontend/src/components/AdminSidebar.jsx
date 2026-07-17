import { Plus, Pencil, Trash2, ChevronUp, ChevronDown, Settings as SettingsIcon, Image, Users, BarChart3, ShieldCheck, MessageSquarePlus } from 'lucide-react';
import { getIcon } from './icons.js';

const SECTIONS = [
  { key: 'wiki',        label: 'WIKI',               icon: Image },
  { key: 'team',        label: 'SUR NOUS',            icon: Users },
  { key: 'staff',       label: 'RÈGLEMENT STAFF',     icon: ShieldCheck },
  { key: 'proposals',   label: 'PROPOSITIONS',        icon: MessageSquarePlus },
  { key: 'data',        label: 'DATA',                icon: BarChart3 },
  { key: 'settings',    label: 'RÉGLAGES DU SITE',    icon: SettingsIcon },
];

export default function AdminSidebar({ categories, activeId, onSelect, onCreate, onEdit, onDelete, onMove, view, onViewChange }) {
  return (
    <aside className="w-full shrink-0 sm:w-72">
      <p className="mb-2 px-1 text-[10px] font-semibold tracking-[0.2em] text-muted/70">RÈGLEMENT</p>
      <button onClick={onCreate}
        className="mb-3 flex w-full items-center justify-center gap-2 rounded-md bg-accent-gradient py-3 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110">
        <Plus size={15} />NOUVEL ONGLET
      </button>
      <nav className="space-y-1.5">
        {categories.map((category, index) => {
          const Icon = getIcon(category.icon);
          const active = view === 'category' && category.id === activeId;
          return (
            <div key={category.id}
              className={`group flex items-center gap-2 rounded-md border px-2.5 py-2.5 transition ${active ? 'border-accent/40 bg-accent/[0.08]' : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'}`}>
              <button onClick={() => onSelect(category.id)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                <Icon size={15} className={active ? 'text-accent-light' : 'text-muted'} />
                <span className={`truncate text-xs font-semibold tracking-wide ${active ? 'text-white' : 'text-white/80'}`}>{category.label}</span>
              </button>
              <div className="flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                <button onClick={() => onMove(category.id, 'up')} disabled={index === 0} className="rounded p-1 text-muted hover:bg-white/5 hover:text-white disabled:opacity-30"><ChevronUp size={13} /></button>
                <button onClick={() => onMove(category.id, 'down')} disabled={index === categories.length - 1} className="rounded p-1 text-muted hover:bg-white/5 hover:text-white disabled:opacity-30"><ChevronDown size={13} /></button>
                <button onClick={() => onEdit(category)} className="rounded p-1 text-muted hover:bg-white/5 hover:text-white"><Pencil size={13} /></button>
                <button onClick={() => onDelete(category)} className="rounded p-1 text-muted hover:bg-red-500/10 hover:text-red-400"><Trash2 size={13} /></button>
              </div>
            </div>
          );
        })}
        {categories.length === 0 && <p className="px-2.5 py-4 text-center text-xs text-muted">Aucun onglet pour le moment.</p>}
      </nav>

      <p className="mb-2 mt-6 px-1 text-[10px] font-semibold tracking-[0.2em] text-muted/70">AUTRES PAGES</p>
      <nav className="space-y-1.5">
        {SECTIONS.map(section => {
          const Icon = section.icon;
          const active = view === section.key;
          return (
            <button key={section.key} onClick={() => onViewChange(section.key)}
              className={`flex w-full items-center gap-2.5 rounded-md border px-2.5 py-2.5 text-xs font-semibold tracking-wide transition ${active ? 'border-accent/40 bg-accent/[0.08] text-white' : 'border-white/[0.06] bg-white/[0.02] text-white/80 hover:border-white/15'}`}>
              <Icon size={15} className={active ? 'text-accent-light' : 'text-muted'} />
              {section.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
