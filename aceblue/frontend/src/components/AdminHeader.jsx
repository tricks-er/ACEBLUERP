import { Link } from 'react-router-dom';
import { LogOut, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminHeader() {
  const { admin, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-ink/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-2.5">
          <img src="/logo-icon.png" alt="" className="h-7 w-auto" draggable={false} />
          <div className="leading-none">
            <div className="font-display text-[15px] tracking-tight text-white">ACE BLUE</div>
            <div className="text-[9px] font-semibold tracking-[0.3em] text-muted">ADMINISTRATION</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-muted sm:inline">{admin?.email}</span>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-md border border-white/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-white/90 transition hover:border-white/25 hover:bg-white/5"
          >
            <Eye size={14} />
            VOIR LE SITE
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-md border border-red-500/20 bg-red-500/[0.07] px-3.5 py-2 text-xs font-semibold tracking-wide text-red-400 transition hover:bg-red-500/[0.12]"
          >
            <LogOut size={14} />
            DÉCONNEXION
          </button>
        </div>
      </div>
    </header>
  );
}
