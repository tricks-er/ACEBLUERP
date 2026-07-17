import { useState } from 'react';
import { X } from 'lucide-react';
import SlideEditorCanvas from './SlideEditorCanvas.jsx';

export default function SlideEditorModal({ initial, onClose, onSubmit }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [text, setText] = useState(initial?.text || '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || '');
  const [elements, setElements] = useState(
    initial?.elements || [
      { id: 'tmp-title', type: 'title', x: 8, y: 12, width: 50 },
      { id: 'tmp-text', type: 'text', x: 8, y: 32, width: 50 },
    ]
  );
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const previewSlide = { title, text, imageUrl, elements };

  const handleImageUrlChange = (value) => {
    setImageUrl(value);
    const hasImageElement = elements.some((e) => e.type === 'image');
    if (value && !hasImageElement) {
      setElements((prev) => [...prev, { id: 'tmp-image', type: 'image', x: 58, y: 15, width: 34 }]);
    }
    if (!value) {
      setElements((prev) => prev.filter((e) => e.type !== 'image'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ title, text, imageUrl, elements });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm">
      <div className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0B0F1C] shadow-glow">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
          <h3 className="font-display text-lg tracking-tight text-white">
            {initial ? 'Modifier la diapo' : 'Nouvelle diapo'}
          </h3>
          <button onClick={onClose} className="rounded-md p-1.5 text-muted transition hover:bg-white/5 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">TITRE</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex : Bienvenue sur ACE BLUE"
                className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
                IMAGE (lien URL, optionnel)
              </label>
              <input
                value={imageUrl}
                onChange={(e) => handleImageUrlChange(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">TEXTE</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              placeholder="Décrivez votre serveur, son ambiance, ses spécificités..."
              className="w-full resize-none rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
              MISE EN PAGE
            </label>
            <SlideEditorCanvas slide={previewSlide} onElementsChange={setElements} />
          </div>

          {error && (
            <p className="rounded-md border border-red-500/20 bg-red-500/[0.07] px-3.5 py-2.5 text-xs text-red-400">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-md border border-white/10 py-3 text-xs font-semibold tracking-wide text-white/80 transition hover:bg-white/5"
            >
              ANNULER
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-md bg-accent-gradient py-3 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'ENREGISTREMENT...' : 'ENREGISTRER'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
