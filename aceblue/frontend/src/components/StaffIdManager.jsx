import { useState } from 'react';
import { Plus, Trash2, KeyRound } from 'lucide-react';

export default function StaffIdManager({ staffIds, onCreate, onDelete }) {
  const [value, setValue] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!value.trim()) {
      setError('Veuillez saisir une valeur pour cet identifiant.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onCreate({ value: value.trim(), label: label.trim() });
      setValue('');
      setLabel('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] p-5">
      <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-muted">
        <KeyRound size={14} />
        IDENTIFIANTS STAFF AUTORISÉS
      </h3>

      <form onSubmit={handleSubmit} className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Identifiant (ex : STAFF2026)"
          className="flex-1 rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
        />
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Note (optionnel, ex : Sam)"
          className="flex-1 rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center justify-center gap-2 rounded-md bg-accent-gradient px-4 py-2.5 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
        >
          <Plus size={14} />
          AJOUTER
        </button>
      </form>

      {error && (
        <p className="mb-3 rounded-md border border-red-500/20 bg-red-500/[0.07] px-3.5 py-2.5 text-xs text-red-400">
          {error}
        </p>
      )}

      {staffIds.length === 0 ? (
        <p className="py-4 text-center text-xs text-muted">Aucun identifiant staff pour le moment.</p>
      ) : (
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-md border border-white/[0.06]">
          {staffIds.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate font-mono text-sm text-white">{entry.value}</p>
                {entry.label && <p className="truncate text-[11px] text-muted">{entry.label}</p>}
              </div>
              <button
                onClick={() => onDelete(entry)}
                className="shrink-0 rounded p-1.5 text-muted transition hover:bg-red-500/10 hover:text-red-400"
                aria-label="Révoquer cet identifiant"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="mt-3 text-[11px] text-muted">
        Révoquer un identifiant coupe immédiatement l'accès, même si la personne l'avait déjà validé sur son
        navigateur.
      </p>
    </div>
  );
}
