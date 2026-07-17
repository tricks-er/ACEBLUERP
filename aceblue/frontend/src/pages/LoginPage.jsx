import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Connexion impossible.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-radial-glow" />

      <div className="relative w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-muted transition hover:text-white"
        >
          <ArrowLeft size={14} />
          RETOUR
        </Link>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B0F1C]/80 p-8 shadow-card backdrop-blur-sm">
          <div className="flex flex-col items-center text-center">
            <img src="/logo-icon.png" alt="ACE BLUE" className="h-10 w-auto" draggable={false} />
            <p className="mt-5 text-[11px] font-semibold tracking-[0.25em] text-accent-light">
              ESPACE ADMINISTRATEUR
            </p>
            <h1 className="mt-1 font-display text-2xl tracking-tight text-white">CONNEXION</h1>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
                EMAIL
              </label>
              <div className="flex items-center gap-2.5 rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-3 transition focus-within:border-accent/40">
                <Mail size={15} className="text-muted" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@aceblue.fr"
                  className="w-full bg-transparent text-sm text-white placeholder:text-muted/60 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted">
                MOT DE PASSE
              </label>
              <div className="flex items-center gap-2.5 rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-3 transition focus-within:border-accent/40">
                <Lock size={15} className="text-muted" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-sm text-white placeholder:text-muted/60 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-md border border-red-500/20 bg-red-500/[0.07] px-3.5 py-2.5 text-xs text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-accent-gradient py-3.5 text-xs font-bold tracking-[0.2em] text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'CONNEXION...' : 'SE CONNECTER'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
