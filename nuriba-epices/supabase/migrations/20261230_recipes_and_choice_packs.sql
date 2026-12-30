-- 1. Packs « au choix » : number of spices the customer picks (null = fixed pack)
alter table public.bundles add column if not exists choose_count integer
  check (choose_count between 1 and 20);
update public.bundles set choose_count = 3 where slug = 'pack-reveillon';

-- 2. Recipe videos
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 100),
  description text check (description is null or char_length(description) <= 3000),
  video_url text not null,
  poster_url text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.recipes enable row level security;
revoke all on public.recipes from anon, authenticated;
grant select on public.recipes to anon;
grant select, insert, update, delete on public.recipes to authenticated;
create policy "Public can read visible recipes" on public.recipes
  for select to anon, authenticated using (active);
create policy "Founder can manage recipes" on public.recipes
  for all to authenticated
  using (current_role_nuriba() = 'fondateur'::user_role)
  with check (current_role_nuriba() = 'fondateur'::user_role);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recipe-videos', 'recipe-videos', true, 52428800, array['video/mp4','video/webm'])
on conflict (id) do nothing;
create policy "recipe_videos_read" on storage.objects for select to authenticated
  using (bucket_id = 'recipe-videos' and current_role_nuriba() = 'fondateur'::user_role);
create policy "recipe_videos_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'recipe-videos' and current_role_nuriba() = 'fondateur'::user_role);
create policy "recipe_videos_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'recipe-videos' and current_role_nuriba() = 'fondateur'::user_role);

-- 3. Orders: accept the spices chosen by the customer. Orders without `choices`
--    behave exactly as before.
do $mig$
declare
  src text := pg_get_functiondef('public.place_site_order(text,text,jsonb,text)'::regprocedure);
  a1 text := 'v_notes := v_notes || (v_bundle.name || '' x'' || v_qty);';
  a2 text := 'v_share numeric;';
begin
  if (length(src) - length(replace(src, a1, ''))) / length(a1) <> 1
     or (length(src) - length(replace(src, a2, ''))) / length(a2) <> 1 then
    raise exception 'place_site_order has changed, migration must be reviewed';
  end if;
  src := replace(src, a2, a2 || ' v_running numeric; v_prev int; v_names text; v_count int; v_target int;');
  src := replace(src, a1, $new$
      if v_bundle.choose_count is not null and jsonb_typeof(v_item->'choices') = 'array' then
        if jsonb_array_length(v_item->'choices') > 20 then raise exception 'Invalid pack choices'; end if;
        select sum(greatest(coalesce((c->>'quantity')::int,1),1)),
               sum(p.price * greatest(coalesce((c->>'quantity')::int,1),1)),
               string_agg(case when coalesce((c->>'quantity')::int,1) > 1 then (c->>'quantity') || '× ' else '' end || btrim(p.name), ', ')
          into v_count, v_weight_sum, v_names
          from jsonb_array_elements(v_item->'choices') c join products p on p.id = (c->>'product_id')::uuid;
        if v_count is distinct from v_bundle.choose_count or coalesce(v_weight_sum,0) = 0 then
          raise exception 'Invalid pack choices';
        end if;
        v_notes := v_notes || (v_bundle.name || ' x' || v_qty || ' : ' || v_names);
        -- One line per sachet, so the lines add up exactly to the pack price
        v_target := round(v_bundle.price * (100 - v_code_pct) / 100.0)::int;
        v_running := 0; v_prev := 0;
        for v_comp in
          select jsonb_build_object('product_id', c->>'product_id')
          from jsonb_array_elements(v_item->'choices') c,
               generate_series(1, greatest(coalesce((c->>'quantity')::int,1),1))
        loop
          select price, coalesce(purchase_price,0) + coalesce(transport_cost,0) into v_comp_price, v_comp_cost
            from products where id = (v_comp->>'product_id')::uuid;
          v_running := v_running + v_comp_price;
          v_price := round(v_target * v_running / v_weight_sum)::int - v_prev;
          v_prev := v_prev + v_price;
          insert into order_items (order_id, product_id, quantity, unit_price, unit_cost)
          values (v_order_id, (v_comp->>'product_id')::uuid, v_qty, v_price, v_comp_cost);
          v_total := v_total + v_price * v_qty;
        end loop;
        continue;
      end if;
      $new$ || a1);
  execute src;
end $mig$;
