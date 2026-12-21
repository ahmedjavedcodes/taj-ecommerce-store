-- Storefront: neutral public slugs, and atomic order placement.

-- 1. Public URLs must not carry third-party designer names (PROJECT.md section 2).
--    Slugs now come from TAJ product names. Supplier names stay in product_private.
update products set slug = 'mini-nylon-top-handle-black-flap' where slug = 'longchamp-mini-black';
update products set slug = 'crescent-shoulder-bag-black' where slug = 'coach-joinie';
update products set slug = 'monogram-tote-assorted-prints' where slug = 'mollie';
update products set slug = 'crystal-embellished-oval-clutch' where slug = 'crystal-oval-clutch';
update products set slug = 'horseshoe-clasp-shoulder-bag' where slug = 'gucci-dynosis';
update products set slug = 'quilted-eagle-clasp-mini-bag-assorted' where slug = 'kurt-kingston';
update products set slug = 'crystal-flower-basket-clutch' where slug = 'flower-basket-clutch';
update products set slug = 'crystal-evening-bow-clutch' where slug = 'evening-bow-clutch';
update products set slug = 'quilted-hobo-with-charm-red' where slug = 'ysl-quilted';
update products set slug = 'crystal-dove-clutch-assorted' where slug = 'crystal-dove-clutch';
update products set slug = 'watermelon-crystal-clutch' where slug = 'watermelon-crystal-clutch-large';
update products set slug = 'crystal-butterfly-wing-clutch-green' where slug = 'crystal-butterfly-wing-clutch';
update products set slug = 'crystal-clover-clutch-silver' where slug = 'crystal-clover-clutch';
update products set slug = 'crystal-french-fries-clutch' where slug = 'french-fries-clutch';
update products set slug = 'watermelon-slice-clutch' where slug = 'watermelon-clutch';
update products set slug = 'crystal-cat-clutch' where slug = 'cat-crystal-clutch';
update products set slug = 'small-top-handle-bag-web-stripe' where slug = 'gucci-ophidia-top-handle';
update products set slug = 'small-shoulder-bag-t-clasp' where slug = 'tory-ellenor';
update products set slug = 'curved-shoulder-bag-pink-monogram' where slug = 'teri-shoulder-bag';
update products set slug = 'floral-top-handle-bag' where slug = 'aldo-top-handle';
update products set slug = 'mini-top-handle-bag-black' where slug = 'jacquemus-mini';
update products set slug = 'denim-monogram-shoulder-bag' where slug = 'tabby-bag';
update products set slug = 'quilted-top-handle-bag-double-g-clasp' where slug = 'gg-milano-bag';
update products set slug = 'mini-nylon-top-handle-brown-flap' where slug = 'longchamp-mini-brown';
update products set slug = 'monogram-vanity-case' where slug = 'coach-cosmetic-case';
update products set slug = 'leather-shoulder-bag-tan' where slug = 'parada';
update products set slug = 'flap-top-handle-bag-cream' where slug = 'polene-mokki';
update products set slug = 'printed-satchel-with-strap' where slug = 'coach-rowan-print';
update products set slug = 'chain-wallet-bag-tan' where slug = 'tabby-chain-wallet';
update products set slug = 'chain-shoulder-bag-nude' where slug = 'ysl-kate';
update products set slug = 'curved-shoulder-bag-black' where slug = 'teri-coach-bag';
update products set slug = 'piston-clasp-hobo-burgundy' where slug = 'gucci-jackie';
update products set slug = 'flap-shoulder-bag-black' where slug = 'coach-jet';
update products set slug = 'puff-hobo-bag-crystal-houndstooth' where slug = 'kensington-puff-hobo';
update products set slug = 'mini-chain-shoulder-bag-monogram' where slug = 'gucci-ophidia-mini-chain';
update products set slug = 'quilted-east-west-bag-burgundy' where slug = 'chanel-hobo';
update products set slug = 'top-handle-crossbody-red' where slug = 'valentino-crossbody';
update products set slug = 'bucket-bag-large' where slug = 'coach-willow-bucket';
update products set slug = 'crescent-hobo-white' where slug = 'coach-swinger';
update products set slug = 'shoulder-bag-black' where slug = 'hamptons-bag';
update products set slug = 'chevron-quilted-shoulder-bag' where slug = 'gucci-marmount';
update products set slug = 'ribbed-top-handle-bag-burgundy' where slug = 'gucci-milano-bag';
update products set slug = 'crystal-star-clutch' where slug = 'star-crystal-clutch';
update products set slug = 'satchel-pink-monogram' where slug = 'coach-rowan-pink';
update products set slug = 'soft-leather-tote-black' where slug = 'polene-cyme';
update products set slug = 'dome-satchel-monogram' where slug = 'mk-dome';
update products set slug = 'structured-tote-cream' where slug = 'jw-pei-hana';
update products set slug = 'monogram-tote-brown' where slug = 'coach-maggie';
update products set slug = 'monogram-tote-black' where slug = 'lv-go-mm';
update products set slug = 'monogram-tote-25-pink' where slug = 'coach-mollie-25';
update products set slug = 'chain-satchel-brown' where slug = 'mk-cynthia';
update products set slug = 'saffiano-tote-burgundy' where slug = 'mk-saffiano-tote';
update products set slug = 'canvas-field-tote' where slug = 'coach-field-tote';
update products set slug = 'woven-stripe-top-handle-bag' where slug = 'fendi-peekaboo';
update products set slug = 'monogram-tote-tan' where slug = 'coach-maggie-bag';
update products set slug = 'monogram-tote-with-pouch-medium' where slug = 'goyard-style-tote';
update products set slug = 'barrel-bag-with-tassel-black' where slug = 'coach-barrel-bag';
update products set slug = 'mini-top-handle-bag-with-charms' where slug = 'hermes-mini-kelly';
update products set slug = 'shoulder-bag-26-gold-hardware' where slug = 'coach-tabby-26-bling';
update products set slug = 'floral-dome-satchel' where slug = 'aldo-satchel';
update products set slug = 'ring-handle-bag-19-black' where slug = 'coach-lana-19';
update products set slug = 'printed-city-tote-blue' where slug = 'coach-city-tote-blue';
update products set slug = 'structured-tote-large-olive' where slug = 'jw-hana-large';
update products set slug = 'brown-leather-satchel-tote' where slug = 'brown-leather-satchel';

-- 2. place_order: checks prices and stock on the server and takes stock in one transaction,
--    so two buyers cannot both get the last bag. Only the server (service role) may call it.
create or replace function place_order(
  p_customer_name text,
  p_phone text,
  p_city text,
  p_address text,
  p_items jsonb
)
returns table (out_id uuid, out_order_no bigint)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_subtotal int;
  v_bad uuid;
  v_lines int;
  v_order_id uuid;
  v_order_no bigint;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;
  if char_length(coalesce(trim(p_customer_name), '')) not between 2 and 80
     or p_phone !~ '^03[0-9]{9}$'
     or char_length(coalesce(trim(p_city), '')) not between 2 and 60
     or char_length(coalesce(trim(p_address), '')) not between 8 and 300 then
    raise exception 'BAD_INPUT';
  end if;

  -- Lock the rows being bought, in a fixed order to avoid deadlocks.
  perform 1 from variants v
  where v.id in (select (e->>'variant_id')::uuid from jsonb_array_elements(p_items) e)
  order by v.id
  for update;

  with req as (
    select (e->>'variant_id')::uuid as variant_id, sum((e->>'qty')::int)::int as qty
    from jsonb_array_elements(p_items) e
    group by 1
  )
  select
    count(*)::int,
    sum(p.price_pkr * r.qty)::int,
    (array_agg(r.variant_id) filter (
      where v.id is null or not p.is_active or r.qty is null or r.qty < 1 or r.qty > 10 or v.stock < r.qty
    ))[1]
  into v_lines, v_subtotal, v_bad
  from req r
  left join variants v on v.id = r.variant_id
  left join products p on p.id = v.product_id;

  if v_lines > 20 then raise exception 'BAD_INPUT'; end if;
  if v_bad is not null then raise exception 'UNAVAILABLE:%', v_bad; end if;

  insert into orders (customer_name, phone, city, address, subtotal_pkr, delivery_pkr, total_pkr)
  values (trim(p_customer_name), p_phone, trim(p_city), trim(p_address), v_subtotal, 0, v_subtotal)
  returning orders.id, orders.order_no into v_order_id, v_order_no;

  with req as (
    select (e->>'variant_id')::uuid as variant_id, sum((e->>'qty')::int)::int as qty
    from jsonb_array_elements(p_items) e
    group by 1
  )
  insert into order_items (order_id, variant_id, qty, unit_price_pkr)
  select v_order_id, r.variant_id, r.qty, p.price_pkr
  from req r
  join variants v on v.id = r.variant_id
  join products p on p.id = v.product_id;

  with req as (
    select (e->>'variant_id')::uuid as variant_id, sum((e->>'qty')::int)::int as qty
    from jsonb_array_elements(p_items) e
    group by 1
  )
  update variants v set stock = v.stock - r.qty
  from req r
  where v.id = r.variant_id;

  return query select v_order_id, v_order_no;
end;
$$;

revoke all on function place_order(text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function place_order(text, text, text, text, jsonb) to service_role;
