import { useState, useEffect } from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import Header from '../components/Header.jsx';
import RuleList from '../components/RuleList.jsx';
import { useData } from '../context/DataContext.jsx';
import { useStaffAccess } from '../hooks/useStaffAccess.js';
import { useTabTracking } from '../hooks/useTabTracking.js';
import { api } from '../api/client.js';

export default function StaffPage() {
  const { settings } = useData();
  const { staffId, status, error, submitId, clearAccess } = useStaffAccess();
  const [inputValue, setInputValue] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [rules, setRules] = useState([]);
  const [rulesError, setRulesError] = useState(null);
  const [rulesLoading, setRulesLoading] = useState(false);

  useTabTracking('reglement-staff', 'RÈGLEMENT STAFF');

  useEffect(() => {
    if (status !== 'granted') return;
    setRulesLoading(true);
    setRulesError(null);
    api
      .getStaffRules(staffId)
      .then((data) => setRules(data.sort((a, b) => a.order - b.order)))
      .catch((err) => setRulesError(err.message))
      .finally(() => setRulesLoading(false));
  }, [status, staffId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await submitId(inputValue);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-ink">
      <Header settings={settings} />

      <main className="mx-auto max-w-3xl px-6 py-16">
        {status === 'checking' && (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
          </div>
        )}

        {status === 'denied' && (
          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-x-0 -top-20 h-72 bg-radial-glow" />
            <div className="relative mx-auto max-w-md rounded-xl border border-white/[0.08] bg-[#0B0F1C]/80 p-8 text-center shadow-card backdrop-blur-sm">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-accent/[0.08]">
                <Lock size={20} className="text-accent-light" />
              </div>
              <p className="mb-1 text-[11px] font-semibold tracking-[0.25em] text-accent-light">ACCÈS RESTREINT</p>
              <h1 className="mb-2 font-display text-2xl tracking-tight text-white">RÈGLEMENT STAFF</h1>
              <p className="mb-6 text-sm text-muted">
                Cette section est réservée à l'équipe. Entrez votre identifiant staff pour y accéder.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Identifiant staff"
                  autoFocus
                  className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-3 text-center text-sm tracking-wide text-white placeholder:text-muted/60 focus:border-accent/40 focus:outline-none"
                />

                {error && (
                  <p className="rounded-md border border-red-500/20 bg-red-500/[0.07] px-3.5 py-2.5 text-xs text-red-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-md bg-accent-gradient py-3 text-xs font-bold tracking-[0.2em] text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
                >
                  {submitting ? 'VÉRIFICATION...' : 'VALIDER'}
                </button>
              </form>
            </div>
          </div>
        )}

        {status === 'granted' && (
          <>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="mb-1 text-[11px] font-semibold tracking-[0.25em] text-accent-light">ACCÈS STAFF</p>
                <h1 className="font-display text-3xl tracking-tight text-white">RÈGLEMENT STAFF</h1>
              </div>
              <button
                onClick={clearAccess}
                className="flex items-center gap-2 rounded-md border border-white/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-white/80 transition hover:border-white/25 hover:bg-white/5"
              >
                <ShieldAlert size={14} />
                QUITTER L'ACCÈS
              </button>
            </div>

            {rulesLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
              </div>
            ) : rulesError ? (
              <p className="text-center text-sm text-muted">{rulesError}</p>
            ) : (
              <RuleList rules={rules} emptyLabel="Aucun règlement staff n'a encore été ajouté." />
            )}
          </>
        )}
      </main>
    </div>
  );
}
