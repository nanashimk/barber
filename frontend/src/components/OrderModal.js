import { useEffect, useState } from "react";
import { X, ShieldCheck, ArrowRight, UserPlus, LogIn } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../lib/api";

export default function OrderModal({ pack, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    address: "",
    city: "",
    postal_code: "",
    country: "France",
  });

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  // Pre-fill from profile
  useEffect(() => {
    if (!user) return;
    api.get("/user/me").then(({ data }) => {
      const p = data.profile || {};
      setForm((f) => ({
        ...f,
        full_name: p.full_name || user.user_metadata?.full_name || "",
        phone: p.phone || "",
        address: p.address || "",
        city: p.city || "",
        postal_code: p.postal_code || "",
        country: p.country || "France",
      }));
    }).catch(() => {});
  }, [user]);

  const handleChange = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!user) {
      sessionStorage.setItem("pending_pack", pack.key);
      navigate("/login?redirect=/#packs");
      return;
    }
    if (!form.full_name || !form.address || !form.city || !form.postal_code) {
      toast.error("Merci de remplir l'adresse de livraison");
      return;
    }
    setLoading(true);
    try {
      // Save profile
      await api.post("/user/profile", form).catch(() => {});
      const { data } = await api.post("/checkout/create-session", {
        pack: pack.key,
        origin_url: window.location.origin,
        shipping: form,
        user_id: user.id,
        user_email: user.email,
      });
      window.location.href = data.url;
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la création du paiement");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4" data-testid="order-modal">
      <div className="bg-canvas rounded-t-3xl md:rounded-3xl w-full max-w-2xl max-h-[92dvh] overflow-y-auto border border-beigeDeep">
        <div className="sticky top-0 bg-canvas border-b border-beigeDeep flex items-center justify-between p-5">
          <div>
            <div className="eyebrow">{pack.tier}</div>
            <div className="font-display text-2xl">{pack.name} · {pack.price}€</div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full hover:bg-beige flex items-center justify-center" data-testid="order-modal-close">
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          {!user ? (
            <div className="text-center py-6">
              <h3 className="font-display text-2xl">Avant de commander…</h3>
              <p className="text-ash mt-2 max-w-md mx-auto">
                Crée un compte (ou connecte-toi) pour accéder à ton espace client après le paiement&nbsp;: suivi de livraison, formation, vidéos.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
                <Link to={`/signup?pack=${pack.key}`} className="btn-primary" data-testid="order-go-signup">
                  <UserPlus size={16} /> Créer un compte
                </Link>
                <Link to={`/login?pack=${pack.key}`} className="btn-secondary" data-testid="order-go-login">
                  <LogIn size={16} /> Se connecter
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <h3 className="font-display text-xl">Adresse de livraison</h3>
                <p className="text-xs text-ash mt-1">Ton commande sera expédiée à cette adresse.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Nom complet" value={form.full_name} onChange={handleChange("full_name")} testid="order-full-name" required />
                <Field label="Téléphone" value={form.phone} onChange={handleChange("phone")} testid="order-phone" type="tel" />
              </div>
              <Field label="Adresse" value={form.address} onChange={handleChange("address")} testid="order-address" required />
              <div className="grid sm:grid-cols-3 gap-3">
                <Field label="Code postal" value={form.postal_code} onChange={handleChange("postal_code")} testid="order-postal" required />
                <Field label="Ville" value={form.city} onChange={handleChange("city")} testid="order-city" required />
                <Field label="Pays" value={form.country} onChange={handleChange("country")} testid="order-country" />
              </div>

              <div className="bg-beige/60 rounded-xl p-4 text-xs flex items-center gap-2 text-ash">
                <ShieldCheck size={14} className="text-success" />
                Paiement 100% sécurisé via Stripe. Tu seras redirigé vers la page de paiement officielle.
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60" data-testid="order-submit">
                {loading ? "Redirection…" : <>Payer {pack.price}€ <ArrowRight size={16} /></>}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, testid, type = "text", required }) {
  return (
    <label className="block">
      <span className="label">{label}{required && " *"}</span>
      <input type={type} value={value} onChange={onChange} className="input" data-testid={testid} required={required} />
    </label>
  );
}
