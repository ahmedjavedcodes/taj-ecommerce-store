-- TAJ store: initial schema and row-level security

create table categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_en text not null,
  name_ur text,
  sort int not null default 0
);

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category_id uuid references categories(id),
  price_pkr int not null check (price_pkr >= 0),
  compare_at_pkr int,
  description text,
  dimensions text,
  material_notes text,
  is_new boolean not null default false,
  is_limited boolean not null default false,
  is_active boolean not null default true,
  model_url text,
  created_at timestamptz not null default now()
);

create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  url text not null,
  alt text,
  sort int not null default 0
);

create table variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  colour_name text not null,
  colour_hex text,
  stock int not null default 0 check (stock >= 0),
  sku text unique
);

create sequence order_no_seq start 1001;

create table orders (
  id uuid primary key default gen_random_uuid(),
  order_no bigint unique not null default nextval('order_no_seq'),
  customer_name text not null,
  phone text not null,
  city text not null,
  area text,
  address text not null,
  notes text,
  subtotal_pkr int not null,
  delivery_pkr int not null default 0,
  total_pkr int not null,
  payment_method text not null default 'cod' check (payment_method in ('cod')),
  status text not null default 'placed'
    check (status in ('placed','confirmed','dispatched','delivered','returned','cancelled')),
  whatsapp_confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  variant_id uuid not null references variants(id),
  qty int not null check (qty > 0),
  unit_price_pkr int not null
);

-- Admin = users listed here (Ahmed only).
create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

alter table categories enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table variants enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table admins enable row level security;

-- Public read of catalogue
create policy "public read categories" on categories for select using (true);
create policy "public read active products" on products for select using (is_active);
create policy "public read images" on product_images for select
  using (exists (select 1 from products p where p.id = product_id and p.is_active));
create policy "public read variants" on variants for select
  using (exists (select 1 from products p where p.id = product_id and p.is_active));

-- Admin full access
create policy "admin all categories" on categories for all using (is_admin()) with check (is_admin());
create policy "admin all products" on products for all using (is_admin()) with check (is_admin());
create policy "admin all images" on product_images for all using (is_admin()) with check (is_admin());
create policy "admin all variants" on variants for all using (is_admin()) with check (is_admin());
create policy "admin all orders" on orders for all using (is_admin()) with check (is_admin());
create policy "admin all order_items" on order_items for all using (is_admin()) with check (is_admin());

-- Orders are created only through a server function (service role) that checks
-- stock and prices on the server; anonymous users get no direct insert/select.

-- API access (project created with "grant API access to new tables" off).
-- RLS above decides which rows each role can actually see or change.
grant usage on schema public to anon, authenticated, service_role;

grant select on categories, products, product_images, variants to anon;

grant select, insert, update, delete
  on categories, products, product_images, variants, orders, order_items
  to authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
