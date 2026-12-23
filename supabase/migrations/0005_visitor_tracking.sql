-- Visitor tracking: our own record of each visit and what the shopper did, shown in /admin/visitors.
-- Anonymous: a random ID kept in the shopper's browser, never a name, phone or IP address.
-- Only the server (service role, /api/track) writes; only admins read.

create table visits (
  id uuid primary key,
  visitor_id uuid not null,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  landing_path text,
  referrer text,
  source text,                 -- instagram, facebook, tiktok, google, whatsapp, direct, or the referring site
  utm_campaign text,
  device text,                 -- phone, tablet, desktop
  browser text,                -- includes "Instagram app", "Facebook app", "TikTok app"
  city text,
  country text,
  pages int not null default 0,
  last_path text,              -- the page they were on last: where they left
  -- Furthest step reached: 1 browsed, 2 viewed a bag, 3 added to bag, 4 checkout, 5 filled details, 6 ordered
  stage smallint not null default 1,
  bag jsonb,                   -- last known bag: [{slug,name,colour,price,qty}]
  bag_value int,
  order_id uuid references orders(id) on delete set null,
  is_returning boolean not null default false
);

create index visits_started_at on visits (started_at desc);
create index visits_visitor on visits (visitor_id);

create table visit_events (
  id bigint generated always as identity primary key,
  visit_id uuid not null references visits(id) on delete cascade,
  at timestamptz not null default now(),
  type text not null,          -- page, view_product, add_to_bag, remove_from_bag, checkout, checkout_details, order, leave
  path text,
  product_slug text,
  data jsonb
);

create index visit_events_visit on visit_events (visit_id, at);
create index visit_events_at_type on visit_events (at desc, type);

alter table visits enable row level security;
alter table visit_events enable row level security;
create policy "admin read visits" on visits for select using (is_admin());
create policy "admin read visit_events" on visit_events for select using (is_admin());

-- API access is off for new tables in this project (0001), so grant it: admins read through the
-- signed-in client (row-level security above still applies), the server writes with the service role.
grant select on visits, visit_events to authenticated;
grant all on visits, visit_events to service_role;
grant usage on all sequences in schema public to service_role;

-- Records one event and keeps its visit up to date, in one round trip.
create or replace function track_event(
  p_visit_id uuid,
  p_visitor_id uuid,
  p_type text,
  p_path text,
  p_product_slug text,
  p_data jsonb,
  p_stage smallint,
  p_meta jsonb                 -- only used when the visit is new: landing page, source, device, location
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into visits as v (id, visitor_id, landing_path, referrer, source, utm_campaign, device, browser, city, country, is_returning)
  values (
    p_visit_id, p_visitor_id, p_path,
    p_meta->>'referrer', p_meta->>'source', p_meta->>'utm_campaign',
    p_meta->>'device', p_meta->>'browser', p_meta->>'city', p_meta->>'country',
    exists (select 1 from visits where visitor_id = p_visitor_id)
  )
  on conflict (id) do nothing;

  insert into visit_events (visit_id, type, path, product_slug, data)
  values (p_visit_id, p_type, p_path, p_product_slug, p_data);

  update visits set
    last_seen_at = now(),
    last_path = case when p_type in ('page', 'view_product', 'checkout') then coalesce(p_path, last_path) else last_path end,
    pages = pages + case when p_type = 'page' then 1 else 0 end,
    stage = greatest(stage, coalesce(p_stage, 1)),
    bag = case when p_data ? 'bag' then p_data->'bag' else bag end,
    bag_value = case when p_data ? 'bag_value' then (p_data->>'bag_value')::int else bag_value end,
    order_id = case
      when p_type = 'order' and (p_data->>'order_id') ~ '^[0-9a-f-]{36}$'
        and exists (select 1 from orders where id = (p_data->>'order_id')::uuid)
      then (p_data->>'order_id')::uuid else order_id end
  where id = p_visit_id;
end;
$$;

revoke all on function track_event(uuid, uuid, text, text, text, jsonb, smallint, jsonb) from public, anon, authenticated;
grant execute on function track_event(uuid, uuid, text, text, text, jsonb, smallint, jsonb) to service_role;

-- Totals for the admin dashboard over a time window. Runs as the caller, so only admins get rows.
create or replace function visit_summary(p_from timestamptz, p_to timestamptz)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with v as (select * from visits where started_at >= p_from and started_at < p_to),
  e as (
    select product_slug, type from visit_events
    where at >= p_from and at < p_to and type in ('view_product', 'add_to_bag') and product_slug is not null
  )
  select jsonb_build_object(
    'visits', (select count(*) from v),
    'visitors', (select count(distinct visitor_id) from v),
    'returning', (select count(*) from v where is_returning),
    'viewed', (select count(*) from v where stage >= 2),
    'added', (select count(*) from v where stage >= 3),
    'checkout', (select count(*) from v where stage >= 4),
    'details', (select count(*) from v where stage >= 5),
    'ordered', (select count(*) from v where stage >= 6),
    'abandoned_value', (select coalesce(sum(bag_value), 0) from v
                        where stage in (4, 5) and order_id is null and last_seen_at < now() - interval '30 minutes'),
    'sources', coalesce((select jsonb_agg(s order by s.visits desc) from (
        select coalesce(source, 'direct') as source, count(*) as visits,
               count(*) filter (where stage >= 3) as added,
               count(*) filter (where stage >= 6) as ordered
        from v group by 1) s), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(d order by d.visits desc) from (
        select coalesce(device, 'unknown') as device, count(*) as visits from v group by 1) d), '[]'::jsonb),
    'products', coalesce((select jsonb_agg(p order by p.views desc) from (
        select product_slug as slug,
               count(*) filter (where type = 'view_product') as views,
               count(*) filter (where type = 'add_to_bag') as adds
        from e group by 1 order by 2 desc limit 10) p), '[]'::jsonb)
  );
$$;
