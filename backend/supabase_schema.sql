-- BarberPro Supabase schema
-- Apply via: Supabase Dashboard -> SQL Editor -> paste & run.
-- Or run scripts/setup_supabase.py with the DB password.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
    id uuid primary key,
    email text,
    full_name text,
    phone text,
    address text,
    city text,
    postal_code text,
    country text default 'France',
    created_at timestamptz default now()
);

create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    user_id uuid,
    user_email text not null,
    pack text not null,
    amount numeric(10,2) not null,
    currency text default 'EUR',
    stripe_session_id text unique,
    payment_status text default 'pending',
    shipping_full_name text,
    shipping_phone text,
    shipping_address text,
    shipping_city text,
    shipping_postal_code text,
    shipping_country text default 'France',
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);
create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_email on public.orders(user_email);
create index if not exists idx_orders_status on public.orders(payment_status);

create table if not exists public.delivery_updates (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    status text not null,
    message text,
    tracking_number text,
    carrier text,
    created_at timestamptz default now()
);
create index if not exists idx_du_order on public.delivery_updates(order_id);

create table if not exists public.formation_videos (
    id uuid primary key default gen_random_uuid(),
    module_num int not null,
    module_title text not null,
    title text not null,
    description text,
    youtube_url text not null,
    position int default 0,
    created_at timestamptz default now()
);
create index if not exists idx_fv_module on public.formation_videos(module_num);

-- We rely on the service-role key from the backend, so RLS is intentionally
-- left disabled. Frontend never reads these tables directly.
alter table public.profiles disable row level security;
alter table public.orders disable row level security;
alter table public.delivery_updates disable row level security;
alter table public.formation_videos disable row level security;
