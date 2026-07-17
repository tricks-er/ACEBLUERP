import { useState } from 'react';
import Modal from './Modal.jsx';

export default function RuleFormModal({ initial, onClose, onSubmit }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [content, setContent] = useState(initial?.content || '');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Le titre du règlement est requis.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ title, content });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title={initial ? 'Modifier le règlement' : 'Nouveau règlement'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">TITRE</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex : RDM — Random Death Match"
            className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-3 text-sm text-white placeholder:text-muted/60 focus:border-accent/40 focus:outline-none"
            autoFocus
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
            DESCRIPTION
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Détaillez la règle..."
            rows={4}
            className="w-full resize-none rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-3 text-sm text-white placeholder:text-muted/60 focus:border-accent/40 focus:outline-none"
          />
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
    </Modal>
  );
}
