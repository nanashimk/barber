import { Link } from "react-router-dom";
import { Scissors, Menu, X, LogIn, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-canvas/70 border-b border-beigeDeep/60">
      <div className="max-w-6xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group" data-testid="navbar-logo">
          <div className="w-9 h-9 rounded-xl bg-ink text-canvas flex items-center justify-center">
            <Scissors size={18} />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg tracking-tight">BarberPro</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-ash -mt-0.5">Shop · Formation</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm">
          <a href="/#packs" className="text-ash hover:text-ink transition" data-testid="nav-packs">Packs</a>
          <a href="/#formation" className="text-ash hover:text-ink transition" data-testid="nav-formation">Formation</a>
          <a href="/#avis" className="text-ash hover:text-ink transition" data-testid="nav-avis">Avis</a>
          <a href="/#faq" className="text-ash hover:text-ink transition" data-testid="nav-faq">FAQ</a>
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <Link to="/dashboard" className="btn-secondary text-sm" data-testid="nav-dashboard">
              <UserIcon size={16} /> Espace client
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm" data-testid="nav-login">
                <LogIn size={16} /> Se connecter
              </Link>
              <a href="/#packs" className="btn-primary text-sm" data-testid="nav-cta">Commander</a>
            </>
          )}
        </div>

        <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu" data-testid="nav-burger">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-beigeDeep bg-surface px-5 py-4 flex flex-col gap-3">
          <a href="/#packs" onClick={() => setOpen(false)}>Packs</a>
          <a href="/#formation" onClick={() => setOpen(false)}>Formation</a>
          <a href="/#avis" onClick={() => setOpen(false)}>Avis</a>
          <a href="/#faq" onClick={() => setOpen(false)}>FAQ</a>
          {user ? (
            <Link to="/dashboard" className="btn-secondary">Espace client</Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Se connecter</Link>
              <a href="/#packs" className="btn-primary">Commander</a>
            </>
          )}
        </div>
      )}
    </header>
  );
}
