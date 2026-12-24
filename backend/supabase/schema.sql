-- ============================================================================
-- Tap Out Accessories — Supabase PostgreSQL Schema
-- Run this script once in the Supabase SQL Editor.
-- All tables enable Row Level Security (RLS). Backend routes use the server-only
-- SUPABASE_SERVICE_ROLE_KEY which bypasses RLS safely on the server.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared trigger function to maintain updated_at timestamps
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. PRODUCTS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null check (category in ('rings', 'bracelets', 'keychains', 'chains', 'lockets')),
  description text not null default '',
  features text[] not null default '{}',
  price integer not null check (price > 0),
  original_price integer check (original_price is null or original_price >= price),
  discount_percentage integer generated always as (
    case
      when original_price is not null and original_price > price and original_price > 0
      then round(((original_price - price)::numeric / original_price::numeric) * 100)::integer
      else 0
    end
  ) stored,
  sizes text[] not null default '{}',
  option_label text not null default 'Size',
  finish text not null default 'silver' check (finish in ('silver', 'gold', 'black')),
  material text not null default '316L Stainless Steel',
  images text[] not null default '{}',
  badge text check (badge is null or badge in ('New', 'Best Seller', 'Sale')),
  rating numeric(2,1) not null default 4.8 check (rating >= 0 and rating <= 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  in_stock boolean not null default true,
  is_new boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_in_stock on public.products (in_stock);
create index if not exists idx_products_created_at on public.products (created_at desc);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. ADMINS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  username text not null unique check (length(trim(username)) >= 3),
  password_hash text not null,
  role text not null default 'admin' check (role in ('super_admin', 'admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_admins_updated_at on public.admins;
create trigger trg_admins_updated_at
  before update on public.admins
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. ORDERS TABLE (Server-generated sequential order numbers starting at TO-1001)
-- ----------------------------------------------------------------------------
create sequence if not exists public.order_number_seq
  start with 1001
  increment by 1
  minvalue 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('TO-' || nextval('public.order_number_seq')),
  items jsonb not null,
  subtotal integer not null check (subtotal >= 0),
  discount_amount integer not null default 0 check (discount_amount >= 0),
  coupon_code text,
  shipping_charge integer not null default 0 check (shipping_charge >= 0),
  grand_total integer not null check (grand_total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_order_number on public.orders (order_number);

-- ----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.admins enable row level security;
alter table public.orders enable row level security;

-- Allow read-only public SELECT on products (writes go exclusively through the Express API)
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products
  for select
  to anon, authenticated
  using (true);

-- Explicitly deny public access to admins and orders while guaranteeing service_role grants
revoke all on public.admins from anon, authenticated;
revoke all on public.orders from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant select on table public.products to anon, authenticated;
grant all privileges on table public.products to service_role;
grant all privileges on table public.admins to service_role;
grant all privileges on table public.orders to service_role;
grant usage, select on sequence public.order_number_seq to service_role;
