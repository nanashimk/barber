import { Link } from "react-router-dom";
import { XCircle } from "lucide-react";

export default function CheckoutCancel() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-5">
      <div className="card p-10 max-w-lg w-full text-center" data-testid="checkout-cancel">
        <div className="w-16 h-16 rounded-2xl bg-warn/20 text-leather flex items-center justify-center mx-auto"><XCircle size={32} /></div>
        <h1 className="font-display text-3xl mt-5">Paiement annulé</h1>
        <p className="text-ash mt-3">Aucun montant n'a été débité. Tu peux relancer la commande quand tu veux.</p>
        <div className="flex flex-col sm:flex-row gap-3 mt-7 justify-center">
          <Link to="/#packs" className="btn-primary" data-testid="cancel-back-packs">Voir les packs</Link>
          <Link to="/" className="btn-secondary">Retour à l'accueil</Link>
        </div>
      </div>
    </div>
  );
}
