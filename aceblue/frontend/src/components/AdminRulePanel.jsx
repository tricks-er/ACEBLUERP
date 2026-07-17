import { Plus, Pencil, Trash2, ChevronUp, ChevronDown } from 'lucide-react';

export default function AdminRulePanel({ category, title, rules, onCreate, onEdit, onDelete, onMove }) {
  if (!category && !title) {
    return (
      <div className="flex flex-1 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.015] py-24">
        <p className="text-sm text-muted">Sélectionnez un onglet ou créez-en un pour commencer.</p>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-xl tracking-tight text-white">{title || category.label}</h2>
        <button
          onClick={onCreate}
          className="flex items-center gap-2 rounded-md bg-accent-gradient px-4 py-2.5 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110"
        >
          <Plus size={15} />
          AJOUTER UN RÈGLEMENT
        </button>
      </div>

      {rules.length === 0 ? (
        <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] px-6 py-16 text-center">
          <p className="text-sm text-muted">Aucun règlement dans cet onglet. Ajoutez-en un.</p>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.015]">
          {rules.map((rule, index) => (
            <div key={rule.id} className="group flex items-start gap-4 px-5 py-4 transition hover:bg-white/[0.02]">
              <span className="mt-0.5 shrink-0 font-mono text-xs font-semibold text-accent-light/70">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-white">{rule.title}</h3>
                {rule.content && <p className="mt-1 text-[13px] leading-relaxed text-muted">{rule.content}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                <button
                  onClick={() => onMove(rule.id, 'up')}
                  disabled={index === 0}
                  className="rounded p-1.5 text-muted hover:bg-white/5 hover:text-white disabled:opacity-30"
                  aria-label="Monter"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  onClick={() => onMove(rule.id, 'down')}
                  disabled={index === rules.length - 1}
                  className="rounded p-1.5 text-muted hover:bg-white/5 hover:text-white disabled:opacity-30"
                  aria-label="Descendre"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  onClick={() => onEdit(rule)}
                  className="rounded p-1.5 text-muted hover:bg-white/5 hover:text-white"
                  aria-label="Modifier"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => onDelete(rule)}
                  className="rounded p-1.5 text-muted hover:bg-red-500/10 hover:text-red-400"
                  aria-label="Supprimer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
