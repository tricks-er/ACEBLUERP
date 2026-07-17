import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Clock, Pencil, Trash2, Send, RefreshCw } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Modal from './Modal.jsx';

const STATUS_LABELS = { pending: 'En attente', accepted: 'Acceptée', rejected: 'Refusée' };
const STATUS_COLORS = {
  pending:  'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  accepted: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  rejected: 'text-red-400 bg-red-400/10 border-red-400/20',
};

function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_COLORS[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

function EditModal({ proposal, onClose, onSave }) {
  const { token } = useAuth();
  const [title, setTitle]       = useState(proposal.suggestedTitle);
  const [content, setContent]   = useState(proposal.suggestedContent);
  const [adminNote, setNote]     = useState(proposal.adminNote || '');
  const [status, setStatus]     = useState(proposal.status);
  const [saving, setSaving]     = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError]       = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setError(null);
    try {
      const updated = await api.updateProposal(token, proposal.id, {
        suggestedTitle: title, suggestedContent: content, adminNote, status,
      });
      onSave(updated);
      onClose();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handlePublish = async () => {
    if (!window.confirm('Publier cette proposition dans le règlement ?')) return;
    setPublishing(true); setError(null);
    try {
      // D'abord sauvegarder les modifications si titre/contenu ont changé
      await api.updateProposal(token, proposal.id, {
        suggestedTitle: title, suggestedContent: content, adminNote,
      });
      const { rule, proposal: updated } = await api.publishProposal(token, proposal.id);
      onSave(updated);
      onClose();
    } catch (err) { setError(err.message); }
    finally { setPublishing(false); }
  };

  return (
    <Modal title="Modifier la proposition" onClose={onClose}>
      <form onSubmit={handleSave} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <div className="flex items-center gap-2">
          <img src={proposal.discordAvatar} alt="" className="h-8 w-8 rounded-full border border-white/10" />
          <div>
            <p className="text-sm font-semibold text-white">{proposal.discordUsername}</p>
            <p className="text-[11px] text-accent-light">{proposal.categoryLabel}</p>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">TITRE</label>
          <input value={title} onChange={e => setTitle(e.target.value)} required
            className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white focus:border-accent/40 focus:outline-none" />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">CONTENU</label>
          <textarea value={content} onChange={e => setContent(e.target.value)} rows={5} required
            className="w-full resize-none rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white focus:border-accent/40 focus:outline-none" />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">NOTE STAFF (visible publiquement)</label>
          <textarea value={adminNote} onChange={e => setNote(e.target.value)} rows={2}
            placeholder="Ex : Bonne idée mais déjà couverte par l'article 12..."
            className="w-full resize-none rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-muted/50 focus:border-accent/40 focus:outline-none" />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">STATUT</label>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white focus:border-accent/40 focus:outline-none">
            <option value="pending">En attente</option>
            <option value="accepted">Acceptée</option>
            <option value="rejected">Refusée</option>
          </select>
        </div>

        {error && <p className="rounded-md border border-red-500/20 bg-red-500/[0.07] px-3.5 py-2.5 text-xs text-red-400">{error}</p>}

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button type="button" onClick={onClose}
            className="rounded-md border border-white/10 py-2.5 text-xs font-semibold text-white/80 transition hover:bg-white/5">
            ANNULER
          </button>
          <button type="submit" disabled={saving}
            className="rounded-md bg-white/[0.05] border border-white/10 py-2.5 text-xs font-bold text-white transition hover:bg-white/10 disabled:opacity-60">
            {saving ? 'ENREGISTREMENT...' : 'ENREGISTRER'}
          </button>
        </div>
        <button type="button" onClick={handlePublish} disabled={publishing}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-accent-gradient py-2.5 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110 disabled:opacity-60">
          <Send size={13} />{publishing ? 'PUBLICATION...' : 'PUBLIER DANS LE RÈGLEMENT'}
        </button>
      </form>
    </Modal>
  );
}

export default function AdminProposalsPanel() {
  const { token } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('all');
  const [editing, setEditing]     = useState(null);
  const [error, setError]         = useState(null);

  const load = async () => {
    setLoading(true);
    try { setProposals(await api.getProposalsAdmin(token)); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (p) => {
    if (!window.confirm(`Supprimer la proposition de ${p.discordUsername} ?`)) return;
    try {
      await api.deleteProposal(token, p.id);
      setProposals(prev => prev.filter(x => x.id !== p.id));
    } catch (err) { setError(err.message); }
  };

  const handleSave = (updated) => {
    setProposals(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const filtered = filter === 'all' ? proposals : proposals.filter(p => p.status === filter);
  const counts = {
    all: proposals.length,
    pending: proposals.filter(p => p.status === 'pending').length,
    accepted: proposals.filter(p => p.status === 'accepted').length,
    rejected: proposals.filter(p => p.status === 'rejected').length,
  };

  return (
    <div className="flex-1">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl tracking-tight text-white">PROPOSITIONS DE RÈGLES</h2>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-white/10 bg-white/[0.02] p-1">
            {['all', 'pending', 'accepted', 'rejected'].map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`rounded px-3 py-1.5 text-[11px] font-semibold tracking-wide transition ${filter === s ? 'bg-accent-gradient text-white' : 'text-muted hover:text-white'}`}>
                {s === 'all' ? `TOUTES (${counts.all})` :
                 s === 'pending' ? `ATTENTE (${counts.pending})` :
                 s === 'accepted' ? `ACCEPTÉES (${counts.accepted})` :
                 `REFUSÉES (${counts.rejected})`}
              </button>
            ))}
          </div>
          <button onClick={load} className="rounded-md border border-white/10 p-2 text-muted transition hover:text-white">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {error && <p className="mb-4 rounded-md border border-red-500/20 bg-red-500/[0.07] px-3.5 py-2.5 text-xs text-red-400">{error}</p>}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] px-6 py-12 text-center">
          <p className="text-sm text-muted">Aucune proposition dans cette catégorie.</p>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.015]">
          {filtered.map(p => (
            <div key={p.id} className="group flex items-start gap-4 px-5 py-4 transition hover:bg-white/[0.02]">
              <img src={p.discordAvatar} alt="" className="mt-0.5 h-9 w-9 shrink-0 rounded-full border border-white/10" />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-white">{p.discordUsername}</span>
                  <span className="text-[11px] text-accent-light">{p.categoryLabel}</span>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-sm font-semibold text-white/90">{p.suggestedTitle}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted">{p.suggestedContent}</p>
                {p.adminNote && <p className="mt-1 text-xs text-white/60 italic">Note staff : {p.adminNote}</p>}
                <p className="mt-1 text-[11px] text-muted/50">
                  {new Date(p.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                <button onClick={() => setEditing(p)} className="rounded p-1.5 text-muted hover:bg-white/5 hover:text-white">
                  <Pencil size={14} />
                </button>
                <button onClick={() => handleDelete(p)} className="rounded p-1.5 text-muted hover:bg-red-500/10 hover:text-red-400">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <EditModal proposal={editing} onClose={() => setEditing(null)} onSave={handleSave} />
      )}
    </div>
  );
}
