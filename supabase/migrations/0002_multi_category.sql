-- A bag can sit in several categories, so category membership moves to a join table.
-- Supplier details are internal and live in an admin-only table (RLS cannot hide columns).

create table product_categories (
  product_id uuid not null references products(id) on delete cascade,
  category_id uuid not null references categories(id) on delete cascade,
  sort int not null default 0,
  primary key (product_id, category_id)
);

alter table products drop column category_id;

create table product_private (
  product_id uuid primary key references products(id) on delete cascade,
  supplier_title text,
  designer_reference text,
  colour_count_total int,
  colours_complete boolean not null default true,
  notes text
);

alter table product_categories enable row level security;
alter table product_private enable row level security;

create policy "public read product_categories" on product_categories for select
  using (exists (select 1 from products p where p.id = product_id and p.is_active));
create policy "admin all product_categories" on product_categories for all
  using (is_admin()) with check (is_admin());
create policy "admin all product_private" on product_private for all
  using (is_admin()) with check (is_admin());

grant select on product_categories to anon;
grant select, insert, update, delete on product_categories, product_private to authenticated;
grant all on product_categories, product_private to service_role;
