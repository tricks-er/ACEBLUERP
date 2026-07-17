import { Link, NavLink } from 'react-router-dom';
import { MessageCircle, ExternalLink, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/',              label: 'RÈGLEMENT' },
  { to: '/wiki',          label: 'WIKI' },
  { to: '/sur-nous',      label: 'SUR NOUS' },
  { to: '/reglement-staff', label: 'RÈGLEMENT STAFF' },
  { to: '/propositions',  label: 'PROPOSITIONS' },
];

export default function Header({ settings }) {
  const { isAuthenticated } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/logo-icon.png" alt="" className="h-7 w-auto" draggable={false} />
          <div className="leading-none">
            <div className="font-display text-[15px] tracking-tight text-white">{settings?.siteName || 'ACE BLUE'}</div>
            <div className="text-[9px] font-semibold tracking-[0.3em] text-muted">{settings?.siteSubtitle || 'ROLEPLAY'}</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 sm:flex">
          {NAV_ITEMS.map(item => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'}
              className={({ isActive }) =>
                `border-b-2 pb-[21px] text-xs font-semibold tracking-[0.16em] transition ${
                  isActive ? 'border-accent text-white' : 'border-transparent text-muted hover:text-white/80'
                }`
              }
            >{item.label}</NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a href={settings?.discordUrl || '#'} target="_blank" rel="noreferrer"
            className="hidden items-center gap-2 rounded-md border border-white/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-white/90 transition hover:border-white/25 hover:bg-white/5 sm:flex">
            <MessageCircle size={14} />DISCORD
          </a>
          {isAuthenticated ? (
            <Link to="/admin" className="flex items-center gap-2 rounded-md bg-accent-gradient px-3.5 py-2 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110">
              <ExternalLink size={14} />ADMIN
            </Link>
          ) : (
            <Link to="/connexion" className="flex items-center gap-2 rounded-md bg-accent-gradient px-3.5 py-2 text-xs font-bold tracking-wide text-white shadow-glow transition hover:brightness-110">
              <LogIn size={14} />CONNEXION
            </Link>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="flex items-center gap-4 overflow-x-auto border-t border-white/[0.06] px-6 sm:hidden">
        {NAV_ITEMS.map(item => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}
            className={({ isActive }) =>
              `shrink-0 border-b-2 py-3 text-xs font-semibold tracking-[0.14em] transition ${
                isActive ? 'border-accent text-white' : 'border-transparent text-muted'
              }`
            }
          >{item.label}</NavLink>
        ))}
      </nav>
    </header>
  );
}
