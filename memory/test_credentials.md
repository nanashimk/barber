# BarberPro test credentials

## Pre-seeded test user (Supabase Auth)
- Email: `daryl.barber@gmail.com`
- Password: `TestPass123!`

The user is auto-confirmed (email verification disabled via admin createUser).

## Admin panel
- Footer of homepage → click "Admin" link → enter code: `9376`
- The Admin route is `/admin`

## Stripe
- LIVE keys configured. Use only TEST card if you must avoid real charges:
  Card `4242 4242 4242 4242`, any future expiry, any CVC. (In LIVE mode this card will be rejected — that is expected.)
- For full-flow validation, the checkout session URL must just be reachable (status 200).

## Backend env
- /app/backend/.env contains:
  - SUPABASE_URL, SUPABASE_ANON_KEY (legacy JWT), SUPABASE_PUBLISHABLE_KEY (sb_publishable_...), SUPABASE_SERVICE_ROLE_KEY
  - STRIPE_API_KEY (sk_live_...)
  - ADMIN_CODE=9376
