-- Spices used in each recipe video: [{ "product_id": "<uuid>", "quantity": 1 }]
alter table public.recipes add column if not exists items jsonb not null default '[]'::jsonb
  check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 30);
