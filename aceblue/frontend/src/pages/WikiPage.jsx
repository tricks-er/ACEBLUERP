import Header from '../components/Header.jsx';
import SlideCarousel from '../components/SlideCarousel.jsx';
import { useData } from '../context/DataContext.jsx';
import { useTabTracking } from '../hooks/useTabTracking.js';

export default function WikiPage() {
  const { slides, settings, loading, error } = useData();
  useTabTracking('wiki', 'WIKI');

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

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8 text-center">
          <p className="mb-2 text-[11px] font-semibold tracking-[0.25em] text-accent-light">PRÉSENTATION</p>
          <h1 className="font-display text-3xl tracking-tight text-white sm:text-4xl">WIKI DU SERVEUR</h1>
        </div>

        {error ? (
          <p className="text-center text-sm text-muted">Impossible de charger le WIKI pour le moment.</p>
        ) : (
          <SlideCarousel slides={slides} />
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
