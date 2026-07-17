import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';

const FIELDS = [
  { key: 'siteName', label: 'NOM DU SITE', placeholder: 'ACE BLUE' },
  { key: 'siteSubtitle', label: 'SOUS-TITRE', placeholder: 'ROLEPLAY' },
  { key: 'heroTag', label: 'BADGE (au-dessus du titre)', placeholder: 'SERVEUR FIVEM — ROLEPLAY' },
  { key: 'heroTitlePrefix', label: 'TITRE — PARTIE BLANCHE', placeholder: 'RÈGLEMENT' },
  { key: 'heroTitleHighlight', label: 'TITRE — PARTIE EN BLEU', placeholder: 'OFFICIEL' },
  { key: 'heroSubtitle', label: 'SOUS-TITRE DU HERO', placeholder: 'Le serveur RP premium — règlement officiel' },
  { key: 'discordUrl', label: 'LIEN DISCORD', placeholder: 'https://discord.gg/...' },
  { key: 'serverUrl', label: 'LIEN DE CONNEXION AU SERVEUR', placeholder: 'fivem://connect/...' },
];

export default function AdminSettingsPanel() {
  const { settings, updateSettings } = useData();
  const [form, setForm] = useState(settings || {});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await updateSettings(form);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1">
      <h2 className="mb-5 font-display text-xl tracking-tight text-white">RÉGLAGES DU SITE</h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-lg border border-white/[0.06] bg-white/[0.015] p-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <div key={field.key} className={field.key.includes('Subtitle') ? 'sm:col-span-2' : ''}>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
                {field.label}
              </label>
              <input
                value={form[field.key] ?? ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-3 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none"
              />
            </div>
          ))}
        </div>

        {error && (
          <p className="rounded-md border border-red-500/20 bg-red-500/[0.07] px-3.5 py-2.5 text-xs text-red-400">
            {error}
          </p>
        )}
        {saved && !error && (
          <p className="rounded-md border border-emerald-500/20 bg-emerald-500/[0.07] px-3.5 py-2.5 text-xs text-emerald-400">
            Réglages enregistrés avec succès.
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-accent-gradient px-6 py-3 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
        >
          {saving ? 'ENREGISTREMENT...' : 'ENREGISTRER LES RÉGLAGES'}
        </button>
      </form>
    </div>
  );
}
