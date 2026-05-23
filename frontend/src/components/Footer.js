import { Link } from "react-router-dom";
import { Scissors, Lock } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function Footer() {
  const navigate = useNavigate();
  const [showAdmin, setShowAdmin] = useState(false);
  const [code, setCode] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (code === "9376") {
      sessionStorage.setItem("admin_code", code);
      navigate("/admin");
    } else {
      toast.error("Code invalide");
    }
  };

  return (
    <footer className="bg-ink text-canvas mt-20">
      <div className="max-w-6xl mx-auto px-5 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-canvas text-ink flex items-center justify-center">
              <Scissors size={18} />
            </div>
            <div className="font-display text-xl">BarberPro Shop</div>
          </div>
          <p className="text-sm text-canvas/70 mt-4 max-w-md leading-relaxed">
            Matériel de coiffure professionnel + formation complète en ligne. Le combo qui te lance.
          </p>
        </div>

        <div>
          <div className="eyebrow text-canvas/60 mb-3">Navigation</div>
          <ul className="space-y-2 text-sm">
            <li><a href="/#packs" className="text-canvas/80 hover:text-canvas">Packs</a></li>
            <li><a href="/#formation" className="text-canvas/80 hover:text-canvas">Formation</a></li>
            <li><a href="/#avis" className="text-canvas/80 hover:text-canvas">Avis</a></li>
            <li><a href="/#faq" className="text-canvas/80 hover:text-canvas">FAQ</a></li>
          </ul>
        </div>

        <div>
          <div className="eyebrow text-canvas/60 mb-3">Compte</div>
          <ul className="space-y-2 text-sm">
            <li><Link to="/login" className="text-canvas/80 hover:text-canvas">Se connecter</Link></li>
            <li><Link to="/signup" className="text-canvas/80 hover:text-canvas">Créer un compte</Link></li>
            <li><Link to="/dashboard" className="text-canvas/80 hover:text-canvas">Espace client</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-canvas/10">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-canvas/50">
          <div>© {new Date().getFullYear()} BarberPro Shop — Tous droits réservés.</div>
          <div className="flex items-center gap-4">
            <span>Paiement sécurisé · Stripe</span>
            <button
              onClick={() => setShowAdmin(!showAdmin)}
              className="flex items-center gap-1 hover:text-canvas transition"
              data-testid="footer-admin-toggle"
            >
              <Lock size={12} /> Admin
            </button>
          </div>
        </div>
        {showAdmin && (
          <form
            onSubmit={submit}
            className="max-w-6xl mx-auto px-5 lg:px-8 pb-6 flex items-center gap-2"
            data-testid="footer-admin-form"
          >
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Code admin"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="bg-white/10 text-canvas placeholder-canvas/40 border border-canvas/20 rounded-full px-4 py-2 text-sm outline-none focus:border-canvas/60 w-44"
              data-testid="footer-admin-code-input"
            />
            <button type="submit" className="text-canvas bg-canvas/10 hover:bg-canvas/20 rounded-full px-4 py-2 text-sm" data-testid="footer-admin-submit">
              Accéder
            </button>
          </form>
        )}
      </div>
    </footer>
  );
}
