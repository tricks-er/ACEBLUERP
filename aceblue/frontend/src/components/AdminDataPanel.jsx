import { useEffect, useState, useCallback } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { MousePointerClick, Clock, Eye, RefreshCw, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const PIE_COLORS = ['#2F5FFF', '#5C84FF', '#8AA5FF', '#15306E', '#1640D6', '#3D6CFF', '#0B1D4D', '#6E8CFF'];

const PERIODS = [
  { key: '24h', label: '24 HEURES', since: () => new Date(Date.now() - 24 * 60 * 60 * 1000) },
  { key: '7j', label: '7 JOURS', since: () => new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
  { key: '30j', label: '30 JOURS', since: () => new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
  { key: 'all', label: 'TOUT', since: () => null },
];

function formatDuration(ms) {
  if (!ms) return '0s';
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}min ${seconds}s`;
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
      <div className="mb-2 flex items-center gap-2 text-muted">
        <Icon size={14} />
        <span className="text-[11px] font-semibold tracking-widest">{label}</span>
      </div>
      <p className="font-display text-2xl tracking-tight text-white">{value}</p>
    </div>
  );
}

export default function AdminDataPanel() {
  const { token } = useAuth();
  const [period, setPeriod] = useState('7j');
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [resetting, setResetting] = useState(false);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const periodDef = PERIODS.find((p) => p.key === period);
      const since = periodDef?.since();
      const data = await api.getAnalyticsSummary(token, since ? since.toISOString() : undefined);
      setSummary(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, period]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handleReset = async () => {
    if (!window.confirm('Réinitialiser définitivement toutes les statistiques collectées ?')) return;
    setResetting(true);
    try {
      await api.resetAnalytics(token);
      await fetchSummary();
    } catch (err) {
      setError(err.message);
    } finally {
      setResetting(false);
    }
  };

  const tabs = summary?.tabs || [];
  const totals = summary?.totals || { totalClicks: 0, totalVisits: 0, totalEvents: 0 };

  const barData = tabs.map((t) => ({
    name: t.tabLabel,
    clics: t.clicks,
    visites: t.visits,
  }));

  const pieData = tabs
    .filter((t) => t.totalDurationMs > 0)
    .map((t) => ({ name: t.tabLabel, value: t.totalDurationMs }));

  const avgDurationData = tabs.map((t) => ({
    name: t.tabLabel,
    secondes: Math.round(t.avgDurationMs / 1000),
  }));

  return (
    <div className="flex-1">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl tracking-tight text-white">DATA — STATISTIQUES</h2>

        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-white/10 bg-white/[0.02] p-1">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={`rounded px-3 py-1.5 text-[11px] font-semibold tracking-wide transition ${
                  period === p.key ? 'bg-accent-gradient text-white' : 'text-muted hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button
            onClick={fetchSummary}
            className="rounded-md border border-white/10 p-2 text-muted transition hover:border-white/25 hover:text-white"
            aria-label="Rafraîchir"
          >
            <RefreshCw size={15} />
          </button>
          <button
            onClick={handleReset}
            disabled={resetting}
            className="rounded-md border border-red-500/20 bg-red-500/[0.07] p-2 text-red-400 transition hover:bg-red-500/[0.12] disabled:opacity-50"
            aria-label="Réinitialiser les statistiques"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-md border border-red-500/20 bg-red-500/[0.07] px-3.5 py-2.5 text-xs text-red-400">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
        </div>
      ) : tabs.length === 0 ? (
        <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] px-6 py-16 text-center">
          <p className="text-sm text-muted">
            Pas encore de données pour cette période. Les statistiques s'accumulent au fur et à mesure que des
            visiteurs naviguent sur le site.
          </p>
        </div>
      ) : (
        <>
          {/* Cartes de synthèse */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard icon={MousePointerClick} label="CLICS TOTAUX" value={totals.totalClicks} />
            <StatCard icon={Eye} label="VISITES (SESSIONS PAR ONGLET)" value={totals.totalVisits} />
            <StatCard
              icon={Clock}
              label="ONGLET LE PLUS POPULAIRE"
              value={tabs[0]?.tabLabel || '—'}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Comparaison clics / visites par onglet */}
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] p-5">
              <h3 className="mb-4 text-xs font-semibold tracking-widest text-muted">
                CLICS &amp; VISITES PAR ONGLET
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" tick={{ fill: '#8A93A6', fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis tick={{ fill: '#8A93A6', fontSize: 11 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: '#0B0F1C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#8A93A6' }} />
                  <Bar dataKey="clics" fill="#2F5FFF" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="visites" fill="#5C84FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Répartition du temps passé (camembert) */}
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] p-5">
              <h3 className="mb-4 text-xs font-semibold tracking-widest text-muted">
                RÉPARTITION DU TEMPS PASSÉ
              </h3>
              {pieData.length === 0 ? (
                <div className="flex h-[260px] items-center justify-center">
                  <p className="text-xs text-muted">Pas encore de durée de visite enregistrée.</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatDuration(value)}
                      contentStyle={{ background: '#0B0F1C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Temps moyen par onglet */}
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] p-5 lg:col-span-2">
              <h3 className="mb-4 text-xs font-semibold tracking-widest text-muted">
                TEMPS MOYEN PASSÉ PAR ONGLET (SECONDES)
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={avgDurationData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis type="number" tick={{ fill: '#8A93A6', fontSize: 11 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: '#8A93A6', fontSize: 11 }} width={140} />
                  <Tooltip
                    formatter={(value) => `${value}s`}
                    contentStyle={{ background: '#0B0F1C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                  />
                  <Bar dataKey="secondes" fill="#3D6CFF" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tableau détaillé */}
          <div className="mt-6 overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.015]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11px] font-semibold tracking-widest text-muted">
                  <th className="px-5 py-3">ONGLET</th>
                  <th className="px-5 py-3">CLICS</th>
                  <th className="px-5 py-3">VISITES</th>
                  <th className="px-5 py-3">TEMPS MOYEN</th>
                  <th className="px-5 py-3">TEMPS TOTAL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {tabs.map((t) => (
                  <tr key={t.tabKey} className="text-white/90">
                    <td className="px-5 py-3 font-semibold">{t.tabLabel}</td>
                    <td className="px-5 py-3">{t.clicks}</td>
                    <td className="px-5 py-3">{t.visits}</td>
                    <td className="px-5 py-3">{formatDuration(t.avgDurationMs)}</td>
                    <td className="px-5 py-3">{formatDuration(t.totalDurationMs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
