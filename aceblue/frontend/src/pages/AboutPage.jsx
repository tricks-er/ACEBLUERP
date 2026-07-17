import Header from '../components/Header.jsx';
import TeamMemberCard from '../components/TeamMemberCard.jsx';
import { useData } from '../context/DataContext.jsx';
import { useTabTracking } from '../hooks/useTabTracking.js';

export default function AboutPage() {
  const { teamMembers, settings, loading, error } = useData();
  useTabTracking('sur-nous', 'SUR NOUS');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink">
      <Header settings={settings} />

      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-10 text-center">
          <p className="mb-2 text-[11px] font-semibold tracking-[0.25em] text-accent-light">L'ÉQUIPE</p>
          <h1 className="font-display text-3xl tracking-tight text-white sm:text-4xl">SUR NOUS</h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            Découvrez les personnes qui font vivre {settings?.siteName || 'ACE BLUE'} au quotidien.
          </p>
        </div>

        {error ? (
          <p className="text-center text-sm text-muted">Impossible de charger l'équipe pour le moment.</p>
        ) : teamMembers.length === 0 ? (
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] px-6 py-16 text-center">
            <p className="text-sm text-muted">Aucun membre de l'équipe n'a encore été ajouté.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member) => (
              <TeamMemberCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-white/[0.06] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-6 text-center">
          <img src="/logo-icon.png" alt="" className="h-5 w-auto opacity-70" />
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} {settings?.siteName || 'ACE BLUE'} {settings?.siteSubtitle || 'ROLEPLAY'}.
            Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  );
}
