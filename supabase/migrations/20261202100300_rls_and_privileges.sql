-- APPLIED IN PRODUCTION BY THE USER (2026-12-03). catalog-data-model, SQL 3.

-- S1: the browser does not write catalogue data
revoke insert, update, delete on
  public.categories, public.collections, public.products,
  public.product_images, public.stock_items
from anon, authenticated;

-- S3: do not leak images or stock of inactive products
drop policy if exists "Public read product images" on public.product_images;
create policy "Public read product images" on public.product_images
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_active));

drop policy if exists "Public read available stock" on public.stock_items;
create policy "Public read available stock" on public.stock_items
  for select to anon, authenticated
  using (status = 'available'
         and exists (select 1 from public.products p where p.id = product_id and p.is_active));

-- S2: orders are only born in the initial state and without negative amounts
drop policy if exists "Public insert orders" on public.orders;
create policy "Public insert orders" on public.orders
  for insert to anon, authenticated
  with check (order_status = 'pending' and payment_status = 'pending'
              and total_amount >= 0 and shipping_cost >= 0);

drop policy if exists "Public insert custom orders" on public.custom_orders;
create policy "Public insert custom orders" on public.custom_orders
  for insert to anon, authenticated
  with check (status = 'pending_review');

-- S4: check first who uses the function (select prosrc from pg_proc where proname = 'rls_auto_enable')
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- Rollback: restore the previous policies (using/with check true, or status = 'available')
--   and `grant insert, update, delete on ... to anon, authenticated;`
