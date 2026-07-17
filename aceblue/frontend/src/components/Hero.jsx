import { Search, MessageCircle, ExternalLink } from 'lucide-react';

export default function Hero({ settings, search, onSearchChange }) {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[640px] bg-radial-glow" />

      <div className="relative mx-auto max-w-3xl px-6 pt-20 pb-16 text-center">
        <img
          src="/logo-icon.png"
          alt="ACE BLUE"
          className="mx-auto mb-7 h-16 w-auto drop-shadow-[0_0_30px_rgba(47,95,255,0.5)]"
          draggable={false}
        />

        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/[0.07] px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-accent-light">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-light" />
          {settings?.heroTag || 'SERVEUR FIVEM — ROLEPLAY'}
        </div>

        <h1 className="text-balance font-display text-[2.6rem] leading-[1.05] tracking-tight sm:text-[3.4rem]">
          <span className="text-white">{settings?.heroTitlePrefix || 'RÈGLEMENT'} </span>
          <span className="text-accent-light">{settings?.heroTitleHighlight || 'OFFICIEL'}</span>
        </h1>

        <p className="mx-auto mt-5 max-w-md text-[15px] text-muted">
          {settings?.heroSubtitle || 'Le serveur RP premium — règlement officiel'}
        </p>

        <div className="mx-auto mt-9 max-w-xl">
          <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3.5 shadow-card transition focus-within:border-accent/40">
            <Search size={16} className="text-muted" />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Rechercher dans le règlement..."
              className="w-full bg-transparent text-sm text-white placeholder:text-muted/70 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-7 flex items-center justify-center gap-3">
          <a
            href={settings?.discordUrl || '#'}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-md border border-white/10 px-5 py-2.5 text-xs font-semibold tracking-wide text-white/90 transition hover:border-white/25 hover:bg-white/5"
          >
            <MessageCircle size={15} />
            DISCORD
          </a>
          <a
            href={settings?.serverUrl || '#'}
            className="flex items-center gap-2 rounded-md bg-accent-gradient px-5 py-2.5 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110"
          >
            <ExternalLink size={15} />
            REJOINDRE LE SERVEUR
          </a>
        </div>
      </div>
    </section>
  );
}
