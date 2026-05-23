import { useEffect, useState, useRef } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { api } from "../lib/api";

export default function CheckoutSuccess() {
  const [search] = useSearchParams();
  const sessionId = search.get("session_id");
  const navigate = useNavigate();
  const [status, setStatus] = useState({ payment_status: "pending", status: "open" });
  const [attempts, setAttempts] = useState(0);
  const polling = useRef(false);

  useEffect(() => {
    if (!sessionId || polling.current) return;
    polling.current = true;
    let count = 0;
    const tick = async () => {
      try {
        const { data } = await api.get(`/checkout/status/${sessionId}`);
        setStatus(data);
        setAttempts(++count);
        if (data.payment_status === "paid" || data.status === "expired" || count >= 10) return;
        setTimeout(tick, 2000);
      } catch (e) {
        console.error(e);
        if (count < 10) setTimeout(tick, 2500);
      }
    };
    tick();
  }, [sessionId]);

  const paid = status.payment_status === "paid";

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-5">
      <div className="card p-10 max-w-lg w-full text-center" data-testid="checkout-success">
        {paid ? (
          <>
            <div className="w-16 h-16 rounded-2xl bg-success/20 text-success flex items-center justify-center mx-auto"><CheckCircle2 size={32} /></div>
            <h1 className="font-display text-3xl mt-5">Paiement validé !</h1>
            <p className="text-ash mt-3">Ta commande est confirmée. L'accès à la formation est débloqué et le suivi de livraison est disponible.</p>
            <div className="flex flex-col sm:flex-row gap-3 mt-7 justify-center">
              <button onClick={() => navigate("/dashboard")} className="btn-primary" data-testid="success-go-dashboard">Accéder à mon espace <ArrowRight size={16} /></button>
            </div>
          </>
        ) : status.status === "expired" ? (
          <>
            <h1 className="font-display text-2xl">Session expirée</h1>
            <p className="text-ash mt-2">Ton paiement n'a pas été finalisé.</p>
            <Link to="/#packs" className="btn-secondary mt-6 inline-flex">Recommencer</Link>
          </>
        ) : (
          <>
            <Loader2 size={32} className="mx-auto animate-spin text-sky" />
            <h1 className="font-display text-2xl mt-5">Vérification du paiement…</h1>
            <p className="text-ash mt-2 text-sm">Cela peut prendre quelques secondes ({attempts}/10).</p>
          </>
        )}
      </div>
    </div>
  );
}
