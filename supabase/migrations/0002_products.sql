-- Product catalogue managed from Admin → Products.

begin;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  brand text not null check (char_length(brand) between 2 and 80),
  name text not null check (char_length(name) between 2 and 100),
  detail text not null check (char_length(detail) between 2 and 120),
  price_mvr numeric(12, 2) not null check (price_mvr > 0 and price_mvr <= 99999.99),
  image_url text not null,
  storage_path text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

drop policy if exists products_read on public.products;
drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select to anon
  using (is_active);

drop policy if exists products_authenticated_read on public.products;
create policy products_authenticated_read on public.products for select to authenticated
  using (is_active or public.app_role() = 'admin');

drop policy if exists products_admin_insert on public.products;
create policy products_admin_insert on public.products for insert to authenticated
  with check (public.app_role() = 'admin');

drop policy if exists products_admin_update on public.products;
create policy products_admin_update on public.products for update to authenticated
  using (public.app_role() = 'admin') with check (public.app_role() = 'admin');

drop policy if exists products_admin_delete on public.products;
create policy products_admin_delete on public.products for delete to authenticated
  using (public.app_role() = 'admin');

insert into public.products (id, brand, name, detail, price_mvr, image_url, sort_order)
values
  ('00000000-0000-4000-8000-000000000001', 'Giorgio Armani', 'I Will', 'Eau de Parfum · 100 ml', 2450, '/products/giorgio-armani-i-will.jpeg', 1),
  ('00000000-0000-4000-8000-000000000002', 'Yves Saint Laurent', 'Libre Intense', 'Eau de Parfum Intense · 90 ml', 2850, '/products/ysl-libre-intense.jpeg', 2),
  ('00000000-0000-4000-8000-000000000003', 'Mancera Paris', 'Red Tobacco', 'Eau de Parfum · 120 ml', 2350, '/products/mancera-red-tobacco.jpeg', 3),
  ('00000000-0000-4000-8000-000000000004', 'Prada', 'Paradoxe Virtual Flower', 'Eau de Parfum · 90 ml', 2750, '/products/prada-paradoxe-virtual-flower.jpeg', 4),
  ('00000000-0000-4000-8000-000000000005', 'Burberry', 'Goddess', 'Eau de Parfum · 100 ml', 2850, '/products/burberry-goddess.jpeg', 5),
  ('00000000-0000-4000-8000-000000000006', 'Montblanc', 'Explorer Extreme', 'Parfum · 100 ml', 1950, '/products/montblanc-explorer-extreme.jpeg', 6),
  ('00000000-0000-4000-8000-000000000007', 'Davidoff', 'Cool Elixir', 'Parfum Intense · 50 ml', 1650, '/products/davidoff-cool-elixir.jpeg', 7),
  ('00000000-0000-4000-8000-000000000008', 'Valentino', 'Donna Born in Roma Coral Fantasy', 'Eau de Parfum · 50 ml', 2150, '/products/valentino-coral-fantasy.jpeg', 8),
  ('00000000-0000-4000-8000-000000000009', 'Versace', 'Eros Flame', 'Eau de Parfum · 100 ml', 2250, '/products/versace-eros-flame.jpeg', 9)
on conflict (id) do nothing;

commit;
