import { Plus, Pencil, Trash2, ChevronUp, ChevronDown, User } from 'lucide-react';

export default function AdminTeamPanel({ members, onCreate, onEdit, onDelete, onMove }) {
  return (
    <div className="flex-1">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-xl tracking-tight text-white">SUR NOUS — ÉQUIPE</h2>
        <button
          onClick={onCreate}
          className="flex items-center gap-2 rounded-md bg-accent-gradient px-4 py-2.5 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110"
        >
          <Plus size={15} />
          AJOUTER UN MEMBRE
        </button>
      </div>

      {members.length === 0 ? (
        <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] px-6 py-16 text-center">
          <p className="text-sm text-muted">Aucun membre de l'équipe. Ajoutez le premier.</p>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.015]">
          {members.map((member, index) => (
            <div key={member.id} className="group flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.02]">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/10 bg-white/[0.04]">
                {member.avatarUrl ? (
                  <img src={member.avatarUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted">
                    <User size={16} />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-white">{member.name}</h3>
                {member.role && <p className="text-[11px] font-semibold text-accent-light">{member.role}</p>}
              </div>

              <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                <button
                  onClick={() => onMove(member.id, 'up')}
                  disabled={index === 0}
                  className="rounded p-1.5 text-muted hover:bg-white/5 hover:text-white disabled:opacity-30"
                  aria-label="Monter"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  onClick={() => onMove(member.id, 'down')}
                  disabled={index === members.length - 1}
                  className="rounded p-1.5 text-muted hover:bg-white/5 hover:text-white disabled:opacity-30"
                  aria-label="Descendre"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  onClick={() => onEdit(member)}
                  className="rounded p-1.5 text-muted hover:bg-white/5 hover:text-white"
                  aria-label="Modifier"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => onDelete(member)}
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
