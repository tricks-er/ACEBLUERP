import { Plus, Pencil, Trash2, ChevronUp, ChevronDown } from 'lucide-react';

export default function AdminWikiPanel({ slides, onCreate, onEdit, onDelete, onMove }) {
  return (
    <div className="flex-1">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-xl tracking-tight text-white">WIKI — DIAPORAMA</h2>
        <button
          onClick={onCreate}
          className="flex items-center gap-2 rounded-md bg-accent-gradient px-4 py-2.5 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110"
        >
          <Plus size={15} />
          NOUVELLE DIAPO
        </button>
      </div>

      {slides.length === 0 ? (
        <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] px-6 py-16 text-center">
          <p className="text-sm text-muted">Aucune diapo. Créez la première présentation de votre serveur.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              className="group overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.015] transition hover:border-white/15"
            >
              <div className="relative aspect-video bg-gradient-to-br from-[#070A14] to-[#04060B] p-4">
                <span className="absolute left-2 top-2 rounded bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="flex h-full flex-col justify-center gap-1.5 pl-2">
                  <p className="truncate text-sm font-bold text-white">{slide.title || 'Sans titre'}</p>
                  {slide.text && <p className="line-clamp-2 text-[11px] text-muted">{slide.text}</p>}
                </div>
                {slide.imageUrl && (
                  <img
                    src={slide.imageUrl}
                    alt=""
                    className="absolute right-3 top-3 h-10 w-14 rounded object-cover opacity-80"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-0.5 border-t border-white/[0.06] px-2 py-1.5">
                <button
                  onClick={() => onMove(slide.id, 'up')}
                  disabled={index === 0}
                  className="rounded p-1.5 text-muted hover:bg-white/5 hover:text-white disabled:opacity-30"
                  aria-label="Monter"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  onClick={() => onMove(slide.id, 'down')}
                  disabled={index === slides.length - 1}
                  className="rounded p-1.5 text-muted hover:bg-white/5 hover:text-white disabled:opacity-30"
                  aria-label="Descendre"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  onClick={() => onEdit(slide)}
                  className="rounded p-1.5 text-muted hover:bg-white/5 hover:text-white"
                  aria-label="Modifier"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => onDelete(slide)}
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
