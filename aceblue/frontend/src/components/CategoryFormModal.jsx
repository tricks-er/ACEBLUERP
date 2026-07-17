import { useState } from 'react';
import { ICON_OPTIONS, getIcon } from './icons.js';
import Modal from './Modal.jsx';

export default function CategoryFormModal({ initial, onClose, onSubmit }) {
  const [label, setLabel] = useState(initial?.label || '');
  const [icon, setIcon] = useState(initial?.icon || ICON_OPTIONS[0]);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!label.trim()) {
      setError("Le nom de l'onglet est requis.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ label, icon });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title={initial ? "Modifier l'onglet" : 'Nouvel onglet'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
            NOM DE L'ONGLET
          </label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Ex : POLICE"
            className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-3 text-sm text-white placeholder:text-muted/60 focus:border-accent/40 focus:outline-none"
            autoFocus
          />
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-semibold tracking-widest text-muted">ICÔNE</label>
          <div className="grid grid-cols-5 gap-2">
            {ICON_OPTIONS.map((name) => {
              const Icon = getIcon(name);
              const active = icon === name;
              return (
                <button
                  type="button"
                  key={name}
                  onClick={() => setIcon(name)}
                  className={`flex items-center justify-center rounded-md border py-2.5 transition ${
                    active
                      ? 'border-accent bg-accent/10 text-accent-light'
                      : 'border-white/10 text-muted hover:border-white/25 hover:text-white'
                  }`}
                >
                  <Icon size={16} />
                </button>
              );
            })}
          </div>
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
