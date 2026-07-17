import { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header.jsx';
import Hero from '../components/Hero.jsx';
import CategoryTabs from '../components/CategoryTabs.jsx';
import RuleList from '../components/RuleList.jsx';
import { useData } from '../context/DataContext.jsx';
import { useTabTracking } from '../hooks/useTabTracking.js';

export default function HomePage() {
  const { categories, rules, settings, loading, error } = useData();
  const [activeId, setActiveId] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!activeId && categories.length > 0) {
      setActiveId(categories[0].id);
    }
  }, [categories, activeId]);

  const activeCategory = categories.find((c) => c.id === activeId);

  // Suit le sous-onglet de règlement actif (ex: "reglement:police") pour la comparaison
  // détaillée dans l'onglet DATA admin. Tant qu'aucune catégorie n'est encore chargée,
  // on suit la page règlement de façon générique.
  useTabTracking(
    activeCategory ? `reglement:${activeCategory.slug}` : 'reglement',
    activeCategory ? `Règlement — ${activeCategory.label}` : 'RÈGLEMENT'
  );

  const visibleRules = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (term) {
      // En cas de recherche, on cherche dans TOUT le règlement, toutes catégories confondues
      return rules
        .filter(
          (r) => r.title.toLowerCase().includes(term) || (r.content || '').toLowerCase().includes(term)
        )
        .sort((a, b) => a.order - b.order);
    }

    return rules.filter((r) => r.categoryId === activeId).sort((a, b) => a.order - b.order);
  }, [rules, activeId, search]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-ink px-6 text-center">
        <p className="text-sm text-muted">
          Impossible de charger le règlement. Vérifiez que le serveur API est bien démarré.
        </p>
        <p className="font-mono text-xs text-red-400/80">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink">
      <Header settings={settings} />
      <Hero settings={settings} search={search} onSearchChange={setSearch} />

      {!search && categories.length > 0 && (
        <CategoryTabs categories={categories} activeId={activeId} onSelect={setActiveId} />
      )}

      <main className="mx-auto max-w-6xl px-6 py-10">
        {categories.length === 0 ? (
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] px-6 py-16 text-center">
            <p className="text-sm text-muted">
              Aucun onglet n'a encore été créé. Connectez-vous en tant qu'administrateur pour ajouter le
              règlement.
            </p>
          </div>
        ) : (
          <>
            {search ? (
              <p className="mb-5 text-xs font-semibold uppercase tracking-widest text-muted">
                {visibleRules.length} résultat{visibleRules.length > 1 ? 's' : ''} pour « {search} »
              </p>
            ) : (
              activeCategory && (
                <h2 className="mb-5 text-xs font-semibold uppercase tracking-widest text-muted">
                  {activeCategory.label}
                </h2>
              )
            )}
            <RuleList
              rules={visibleRules}
              emptyLabel={
                search
                  ? 'Aucun résultat ne correspond à votre recherche.'
                  : "Aucun règlement dans cet onglet pour le moment."
              }
            />
          </>
        )}
      </main>

      <footer className="border-t border-white/[0.06] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-6 text-center">
          <img src="/logo-icon.png" alt="" className="h-5 w-auto opacity-70" />
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} {settings?.siteName || 'ACE BLUE'} {settings?.siteSubtitle || 'ROLEPLAY'}
            . Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  );
}
