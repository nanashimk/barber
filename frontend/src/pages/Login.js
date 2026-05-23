import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Scissors, Mail, KeyRound, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const { signIn, user } = useAuth();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const [form, setForm] = useState({ email: "", password: "" });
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
    setLoading(true);
    try {
      await signIn(form);
      toast.success("Connecté !");
      const pack = search.get("pack");
      if (pack) navigate("/#packs");
      else navigate("/dashboard");
    } catch (err) {
      toast.error(err.message || "Échec de connexion");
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
        <h1 className="font-display text-3xl mt-5">Se connecter</h1>
        <p className="text-sm text-ash mt-2">Accède à ton espace client BarberPro.</p>
      </div>
      <form onSubmit={submit} className="space-y-4 mt-8">
        <label className="block">
          <span className="label">Email</span>
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ash" />
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input pl-9" data-testid="login-email" />
          </div>
        </label>
        <label className="block">
          <span className="label">Mot de passe</span>
          <div className="relative">
            <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ash" />
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input pl-9" data-testid="login-password" />
          </div>
        </label>
        <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60" data-testid="login-submit">
          {loading ? "Connexion…" : (<>Se connecter <ArrowRight size={16} /></>)}
        </button>
      </form>
      <div className="text-center text-sm text-ash mt-6">
        Pas encore de compte ?{" "}
        <Link to={`/signup${search.get("pack") ? `?pack=${search.get("pack")}` : ""}`} className="text-ink font-semibold underline-offset-4 hover:underline" data-testid="login-go-signup">Créer un compte</Link>
      </div>
    </AuthShell>
  );
}

export function AuthShell({ children }) {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:block lg:w-1/2 bg-ink text-canvas relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[40rem] h-[40rem] rounded-full bg-sky/30 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-leather/20 blur-3xl" />
        <div className="relative h-full flex flex-col p-12">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-canvas text-ink flex items-center justify-center"><Scissors size={18} /></div>
            <div className="font-display text-lg">BarberPro Shop</div>
          </Link>
          <div className="mt-auto">
            <h2 className="font-display text-5xl leading-[1.05] tracking-tight">Matériel pro<br /><span className="italic text-leather">+ formation</span><br />en accès à vie.</h2>
            <p className="text-canvas/70 mt-5 max-w-md">Connecte-toi pour accéder à tes vidéos, au suivi de ta livraison et à ton espace client.</p>
          </div>
        </div>
      </div>
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
