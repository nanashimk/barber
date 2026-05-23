import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Scissors, Mail, KeyRound, User as UserIcon, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { AuthShell } from "./Login";

export default function Signup() {
  const { signUp, signIn, user } = useAuth();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      const pack = search.get("pack");
      if (pack) navigate("/#packs");
      else navigate("/dashboard");
    }
  }, [user, navigate, search]);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error("Mot de passe : minimum 6 caractères");
      return;
    }
    setLoading(true);
    try {
      await signUp(form);
      // Auto-login if email confirmation is disabled (default Supabase)
      try { await signIn({ email: form.email, password: form.password }); } catch (_) {}
      toast.success("Compte créé !");
      const pack = search.get("pack");
      if (pack) navigate("/#packs");
      else navigate("/dashboard");
    } catch (err) {
      toast.error(err.message || "Échec de création du compte");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="text-center">
        <div className="w-12 h-12 rounded-2xl bg-ink text-canvas flex items-center justify-center mx-auto">
          <Scissors size={20} />
        </div>
        <h1 className="font-display text-3xl mt-5">Créer ton compte</h1>
        <p className="text-sm text-ash mt-2">30 secondes. Ensuite tu peux commander et accéder à ta formation.</p>
      </div>
      <form onSubmit={submit} className="space-y-4 mt-8">
        <label className="block">
          <span className="label">Nom complet</span>
          <div className="relative">
            <UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ash" />
            <input type="text" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input pl-9" data-testid="signup-fullname" />
          </div>
        </label>
        <label className="block">
          <span className="label">Email</span>
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ash" />
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input pl-9" data-testid="signup-email" />
          </div>
        </label>
        <label className="block">
          <span className="label">Mot de passe (min. 6)</span>
          <div className="relative">
            <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ash" />
            <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input pl-9" data-testid="signup-password" />
          </div>
        </label>
        <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60" data-testid="signup-submit">
          {loading ? "Création…" : (<>Créer mon compte <ArrowRight size={16} /></>)}
        </button>
      </form>
      <div className="text-center text-sm text-ash mt-6">
        Déjà un compte ?{" "}
        <Link to={`/login${search.get("pack") ? `?pack=${search.get("pack")}` : ""}`} className="text-ink font-semibold underline-offset-4 hover:underline" data-testid="signup-go-login">Se connecter</Link>
      </div>
    </AuthShell>
  );
}
