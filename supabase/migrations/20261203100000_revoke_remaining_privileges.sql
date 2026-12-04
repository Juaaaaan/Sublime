-- APPLIED IN PRODUCTION BY THE USER (2026-12-03). Follow-up to catalog-data-model S1, SQL 4. Reviewed and applied by the user, never by code.
-- The browser roles keep TRUNCATE/REFERENCES/TRIGGER on the catalogue and UPDATE/DELETE on the
-- order tables. PostgREST cannot TRUNCATE and RLS blocks the writes, so this is defence in depth.
-- The web only reads the catalogue; inserting orders stays allowed by its policies.
begin;

revoke truncate, references, trigger on
  public.categories, public.collections, public.products,
  public.product_images, public.stock_items
from anon, authenticated;

revoke update, delete, truncate, references, trigger on
  public.orders, public.custom_orders
from anon, authenticated;

commit;

-- Rollback:
--   grant truncate, references, trigger on public.categories, public.collections, public.products,
--     public.product_images, public.stock_items to anon, authenticated;
--   grant update, delete, truncate, references, trigger on public.orders, public.custom_orders
--     to anon, authenticated;
