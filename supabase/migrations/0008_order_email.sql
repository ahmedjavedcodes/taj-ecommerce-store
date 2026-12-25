-- Checkout email (owner's request, 25 Dec 2026): optional, plus "Email me new offers and products",
-- which is ticked by default. Saved on the order right after place_order.
alter table orders add column if not exists email text;
alter table orders add column if not exists email_offers boolean not null default false;
