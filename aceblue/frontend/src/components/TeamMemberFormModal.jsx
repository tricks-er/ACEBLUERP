import { useState } from 'react';
import Modal from './Modal.jsx';

export default function TeamMemberFormModal({ initial, onClose, onSubmit }) {
  const [name, setName] = useState(initial?.name || '');
  const [role, setRole] = useState(initial?.role || '');
  const [avatarUrl, setAvatarUrl] = useState(initial?.avatarUrl || '');
  const [bio, setBio] = useState(initial?.bio || '');
  const [discordUrl, setDiscordUrl] = useState(initial?.discordUrl || '');
  const [socialUrl, setSocialUrl] = useState(initial?.socialUrl || '');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Le nom du membre est requis.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ name, role, avatarUrl, bio, discordUrl, socialUrl });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title={initial ? 'Modifier le membre' : 'Nouveau membre'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
              NOM / PSEUDO
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex : John"
              className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
              autoFocus
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">RÔLE</label>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Ex : Fondateur"
              className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
            PHOTO / AVATAR (lien URL)
          </label>
          <input
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
            DESCRIPTION / BIO
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            placeholder="Quelques mots sur ce membre..."
            className="w-full resize-none rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
              LIEN DISCORD
            </label>
            <input
              value={discordUrl}
              onChange={(e) => setDiscordUrl(e.target.value)}
              placeholder="https://discord.com/users/..."
              className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
              LIEN RÉSEAU SOCIAL
            </label>
            <input
              value={socialUrl}
              onChange={(e) => setSocialUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
            />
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
