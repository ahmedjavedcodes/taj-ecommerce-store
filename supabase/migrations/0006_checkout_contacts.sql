-- Abandoned checkouts: keep the name and mobile number a shopper typed at checkout, so TAJ can
-- message them on WhatsApp if they don't finish. Saved once the number is a valid Pakistani mobile;
-- the checkout page says so under the number box. Only admins can read it (visits' policy, 0005).

alter table visits
  add column contact_name text,
  add column contact_phone text,          -- 03XXXXXXXXX, the same form orders use
  add column contact_city text,
  add column contact_at timestamptz,
  add column followed_up_at timestamptz;  -- set by "Mark as messaged" in the admin

create index visits_contact_phone on visits (contact_phone) where contact_phone is not null;

create or replace function track_event(
  p_visit_id uuid,
  p_visitor_id uuid,
  p_type text,
  p_path text,
  p_product_slug text,
  p_data jsonb,
  p_stage smallint,
  p_meta jsonb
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

  -- The contact details live on the visit only, not in the event log.
  insert into visit_events (visit_id, type, path, product_slug, data)
  values (p_visit_id, p_type, p_path, p_product_slug, case when p_type = 'checkout_contact' then null else p_data end);

  update visits set
    last_seen_at = now(),
    last_path = case when p_type in ('page', 'view_product', 'checkout') then coalesce(p_path, last_path) else last_path end,
    pages = pages + case when p_type = 'page' then 1 else 0 end,
    stage = greatest(stage, coalesce(p_stage, 1)),
    bag = case when p_data ? 'bag' then p_data->'bag' else bag end,
    bag_value = case when p_data ? 'bag_value' then (p_data->>'bag_value')::int else bag_value end,
    contact_phone = case when p_type = 'checkout_contact' and p_data ? 'phone' then p_data->>'phone' else contact_phone end,
    contact_name = case when p_type = 'checkout_contact' and p_data ? 'name' then p_data->>'name' else contact_name end,
    contact_city = case when p_type = 'checkout_contact' and p_data ? 'city' then p_data->>'city' else contact_city end,
    contact_at = case when p_type = 'checkout_contact' then coalesce(contact_at, now()) else contact_at end,
    order_id = case
      when p_type = 'order' and (p_data->>'order_id') ~ '^[0-9a-f-]{36}$'
        and exists (select 1 from orders where id = (p_data->>'order_id')::uuid)
      then (p_data->>'order_id')::uuid else order_id end
  where id = p_visit_id;
end;
$$;

revoke all on function track_event(uuid, uuid, text, text, text, jsonb, smallint, jsonb) from public, anon, authenticated;
grant execute on function track_event(uuid, uuid, text, text, text, jsonb, smallint, jsonb) to service_role;

-- "Mark as messaged" from the admin: admins may change only this column.
create policy "admin update visits" on visits for update using (is_admin()) with check (is_admin());
grant update (followed_up_at) on visits to authenticated;

-- Dashboard totals, now with how many abandoned checkouts left a number and how many are still to message.
create or replace function visit_summary(p_from timestamptz, p_to timestamptz)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with v as (select * from visits where started_at >= p_from and started_at < p_to),
  lost as (
    select * from v
    where stage in (4, 5) and order_id is null and last_seen_at < now() - interval '30 minutes'
  ),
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
    'abandoned_value', (select coalesce(sum(bag_value), 0) from lost),
    'abandoned_with_phone', (select count(*) from lost where contact_phone is not null),
    'to_message', (select count(*) from lost l where contact_phone is not null and followed_up_at is null
                   and not exists (select 1 from orders o where o.phone = l.contact_phone and o.created_at > l.started_at)),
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
