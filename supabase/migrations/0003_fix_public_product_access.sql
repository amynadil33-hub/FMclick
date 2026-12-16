-- Allow anonymous website visitors to read active products without requiring
-- permission to execute the protected app_role() helper.

begin;

drop policy if exists products_read on public.products;
drop policy if exists products_public_read on public.products;
drop policy if exists products_authenticated_read on public.products;

create policy products_public_read on public.products for select to anon
  using (is_active);

create policy products_authenticated_read on public.products for select to authenticated
  using (is_active or public.app_role() = 'admin');

commit;
