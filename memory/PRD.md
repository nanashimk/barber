# BarberPro Shop — PRD

## Problem statement
Site existant (`/app/barberpro-shop.html`) à transformer en plateforme moderne. Demandes user (FR):
- Plus fonctionnel, plus beau, plus moderne.
- Palette claire pastel: ciel-blanc, beige-blanc.
- Supabase: auth email + DB (orders, deliveries, vidéos).
- Espace client après paiement: formation (vidéos YouTube), suivi livraison.
- Panel admin via footer + code **9376**: envoyer mises à jour de livraison, ajouter vidéos (lien YouTube uniquement).
- Stripe LIVE pour les paiements.
- Sujet: coiffure / barbier (formation + 3 packs Starter 149€ / Plus 249€ / Elite 399€).

## Architecture
- Frontend: React CRA + Tailwind + framer-motion + Supabase JS + Axios (port 3000, hot reload).
- Backend: FastAPI + supabase-py (service_role) + stripe + httpx (port 8001, supervisor).
- Auth: Supabase Auth (email/password). Inscription → `/api/auth/signup` qui appelle `admin.createUser({email_confirm: True})` pour auto-confirmer. Login direct via supabase-js (clé `sb_publishable_...`).
- JWT user signés ES256 → validation backend via `httpx GET /auth/v1/user` avec apikey publishable.
- DB Supabase Postgres (4 tables: `profiles`, `orders`, `delivery_updates`, `formation_videos`). RLS off — toutes les lectures passent par le backend (service_role).
- Paiement: Stripe Checkout (LIVE), polling via `/api/checkout/status/{sid}` (stripe SDK direct, contournement bug Pydantic) + webhook `/api/webhook/stripe`.

## Personas
- Client: futur barbier, achète un pack, accède formation + suivi.
- Admin (DARYL): gère les commandes/livraisons et publie des vidéos de formation YouTube.

## Implémenté (23 mai 2026)
- [x] Landing modernisée: hero, 3 packs, formation 4 modules, témoignages, FAQ, CTA, footer (palette ciel-beige-blanc, typo Cabinet Grotesk + Satoshi).
- [x] Inscription / Connexion via Supabase Auth (auto-confirm via backend).
- [x] Tunnel de commande: modal adresse → Stripe Checkout LIVE → success/cancel → polling status.
- [x] Espace client (`/dashboard`): onglets Formation (vidéos YouTube par module, verrouillé si non payé) / Livraison (timeline avec 5 statuts + historique) / Mes commandes.
- [x] Panel admin (`/admin`, code **9376** via footer): gestion commandes + envoi mises à jour livraison + ajout/suppression vidéos YouTube par module.
- [x] Schéma Supabase appliqué (pooler aws-1-eu-central-1) + script `/app/scripts/setup_supabase.py`.
- [x] Backend testé end-to-end (21/21 pytest), frontend validé par testing-agent (Home, Auth, Dashboard, Admin, OrderModal).

## Stack
- React 18 + Tailwind 3 + framer-motion + lucide-react + sonner + react-router 6.
- FastAPI 0.115 + supabase-py 2.9 + stripe 15.1 + emergentintegrations + httpx.

## Backlog (P1/P2)
- Forwarder la `metadata` à Stripe (utiliser stripe SDK directement à la création).
- Email transactionnel après chaque mise à jour de livraison (Resend/SendGrid).
- Webhook Stripe avec signature vérifiée (actuellement: `received: true` même en erreur).
- Page « Mot de passe oublié » + reset via Supabase.
- Pagination admin commandes + filtres (statut, date).
- Téléversement de miniatures personnalisées pour les vidéos (optionnel — coût DB).
- 2FA admin (au-delà du code 9376).

## Next actions
- Tester un paiement live de bout en bout dans le navigateur.
- Ajouter les vraies vidéos YouTube de la formation (via panel admin).
- Éventuellement remplacer les images Unsplash par des photos propres au site.
