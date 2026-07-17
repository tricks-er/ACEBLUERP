import { useState, useEffect } from 'react';
import { DiscordLogoIcon } from '../components/DiscordIcon.jsx';
import Header from '../components/Header.jsx';
import { useData } from '../context/DataContext.jsx';
import { useDiscordSession } from '../hooks/useDiscordSession.js';
import { api } from '../api/client.js';
import { CheckCircle2, Clock, XCircle, Send, LogOut, ChevronDown } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const DISCORD_LOGIN_URL = API_BASE.replace('/api', '') + '/api/discord/login';

const STATUS_CONFIG = {
  pending:  { label: 'En attente',  icon: Clock,         color: 'text-yellow-400',  bg: 'bg-yellow-400/10 border-yellow-400/20' },
  accepted: { label: 'Acceptée',    icon: CheckCircle2,  color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  rejected: { label: 'Refusée',     icon: XCircle,       color: 'text-red-400',     bg: 'bg-red-400/10 border-red-400/20' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${cfg.bg} ${cfg.color}`}>
      <Icon size={12} />{cfg.label}
    </span>
  );
}

export default function PropositionsPage() {
  const { categories, settings } = useData();
  const { token, user, loading: sessionLoading, isConnected, logout } = useDiscordSession();

  const [proposals, setProposals]         = useState([]);
  const [loadingData, setLoadingData]     = useState(true);
  const [filter, setFilter]               = useState('all'); // 'all' | 'pending' | 'accepted' | 'rejected'

  // Form state
  const [categoryId, setCategoryId]       = useState('');
  const [suggestedTitle, setSuggestedTitle] = useState('');
  const [suggestedContent, setSuggestedContent] = useState('');
  const [nextNum, setNextNum]             = useState('');
  const [submitting, setSubmitting]       = useState(false);
  const [submitError, setSubmitError]     = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    api.getProposals()
      .then(setProposals)
      .catch(console.error)
      .finally(() => setLoadingData(false));
  }, [submitSuccess]);

  useEffect(() => {
    if (!categoryId) { setNextNum(''); return; }
    api.getNextArticleNumber(categoryId)
      .then(d => setNextNum(d.articleNumber))
      .catch(() => setNextNum(''));
  }, [categoryId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const cat = categories.find(c => c.id === categoryId);
      const articleNum = nextNum || '?';
      const finalTitle = `Article ${articleNum} — ${suggestedTitle.trim()}`;
      await api.createProposal(token, {
        categoryId,
        suggestedTitle: finalTitle,
        suggestedContent,
      });
      setSubmitSuccess(s => !s); // toggle pour refetch
      setCategoryId('');
      setSuggestedTitle('');
      setSuggestedContent('');
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = filter === 'all' ? proposals : proposals.filter(p => p.status === filter);

  return (
    <div className="min-h-screen bg-ink">
      <Header settings={settings} />

      <main className="mx-auto max-w-4xl px-6 py-12">
        {/* Hero */}
        <div className="mb-10 text-center">
          <p className="mb-2 text-[11px] font-semibold tracking-[0.25em] text-accent-light">COMMUNAUTÉ</p>
          <h1 className="font-display text-3xl tracking-tight text-white sm:text-4xl">PROPOSITIONS DE RÈGLES</h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            Une règle à suggérer ? Connectez-vous avec Discord et soumettez votre proposition. Le staff étudiera chaque demande.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Formulaire (2/5) */}
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0F1C]/80 p-6">
              <h2 className="mb-5 font-display text-lg tracking-tight text-white">SOUMETTRE</h2>

              {sessionLoading ? (
                <div className="flex justify-center py-8">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
                </div>
              ) : !isConnected ? (
                <div className="text-center">
                  <p className="mb-4 text-xs text-muted">Connectez-vous avec votre compte Discord pour soumettre une proposition.</p>
                  <a href={DISCORD_LOGIN_URL}
                    className="inline-flex items-center gap-2 rounded-md bg-[#5865F2] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#4752c4]">
                    <DiscordLogoIcon size={18} />
                    SE CONNECTER AVEC DISCORD
                  </a>
                </div>
              ) : (
                <>
                  {/* Profil connecté */}
                  <div className="mb-5 flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <img src={user.discordAvatar} alt="" className="h-8 w-8 rounded-full border border-white/10" />
                      <div>
                        <p className="text-sm font-semibold text-white">{user.discordUsername}</p>
                        <p className="text-[10px] text-muted">Connecté via Discord</p>
                      </div>
                    </div>
                    <button onClick={logout} className="rounded p-1.5 text-muted transition hover:text-red-400">
                      <LogOut size={14} />
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">ONGLET CONCERNÉ</label>
                      <select value={categoryId} onChange={e => setCategoryId(e.target.value)} required
                        className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white focus:border-accent/40 focus:outline-none">
                        <option value="">-- Choisir un onglet --</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                      </select>
                    </div>

                    {nextNum && (
                      <div className="rounded-md border border-accent/20 bg-accent/[0.06] px-3.5 py-2.5 text-xs text-accent-light">
                        Votre proposition sera soumise comme <strong>Article {nextNum}</strong> si acceptée.
                      </div>
                    )}

                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">TITRE DE LA RÈGLE</label>
                      <input value={suggestedTitle} onChange={e => setSuggestedTitle(e.target.value)} required
                        placeholder="Ex : VDM — Vehicle Death Match"
                        className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none" />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">CONTENU DE LA RÈGLE</label>
                      <textarea value={suggestedContent} onChange={e => setSuggestedContent(e.target.value)} required rows={5}
                        placeholder="Décrivez la règle en détail, avec les sanctions éventuelles..."
                        className="w-full resize-none rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none" />
                    </div>

                    {submitError && (
                      <p className="rounded-md border border-red-500/20 bg-red-500/[0.07] px-3.5 py-2.5 text-xs text-red-400">{submitError}</p>
                    )}

                    <button type="submit" disabled={submitting}
                      className="flex w-full items-center justify-center gap-2 rounded-md bg-accent-gradient py-3 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110 disabled:opacity-60">
                      <Send size={14} />{submitting ? 'ENVOI...' : 'SOUMETTRE LA PROPOSITION'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>

          {/* Liste des propositions (3/5) */}
          <div className="lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg tracking-tight text-white">TOUTES LES PROPOSITIONS</h2>
              <select value={filter} onChange={e => setFilter(e.target.value)}
                className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white focus:border-accent/40 focus:outline-none">
                <option value="all">Toutes</option>
                <option value="pending">En attente</option>
                <option value="accepted">Acceptées</option>
                <option value="rejected">Refusées</option>
              </select>
            </div>

            {loadingData ? (
              <div className="flex justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] px-6 py-12 text-center">
                <p className="text-sm text-muted">Aucune proposition pour le moment.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map(p => (
                  <div key={p.id} className="rounded-lg border border-white/[0.06] bg-white/[0.015] p-5 transition hover:bg-white/[0.025]">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <img src={p.discordAvatar} alt="" className="h-7 w-7 rounded-full border border-white/10" />
                        <div>
                          <span className="text-sm font-semibold text-white">{p.discordUsername}</span>
                          <span className="mx-2 text-muted">·</span>
                          <span className="text-[11px] font-medium text-accent-light">{p.categoryLabel}</span>
                        </div>
                      </div>
                      <StatusBadge status={p.status} />
                    </div>
                    <h3 className="mb-1 text-sm font-bold text-white">{p.suggestedTitle}</h3>
                    <p className="text-[13px] leading-relaxed text-muted">{p.suggestedContent}</p>
                    {p.adminNote && (
                      <div className="mt-3 rounded-md border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
                        <p className="text-[11px] font-semibold tracking-wide text-muted">NOTE DU STAFF</p>
                        <p className="text-xs text-white/80">{p.adminNote}</p>
                      </div>
                    )}
                    <p className="mt-3 text-[11px] text-muted/60">
                      {new Date(p.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-white/[0.06] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-6 text-center">
          <img src="/logo-icon.png" alt="" className="h-5 w-auto opacity-70" />
          <p className="text-xs text-muted">© {new Date().getFullYear()} {settings?.siteName || 'ACE BLUE'} ROLEPLAY. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
