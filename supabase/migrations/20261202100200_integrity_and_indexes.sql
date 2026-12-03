-- APPLIED IN PRODUCTION BY THE USER (2026-12-03). catalog-data-model, SQL 2.
-- Read-only check before applying (the partial unique index fails if it returns rows):
--   select product_id from product_images where is_primary group by 1 having count(*) > 1;
alter table public.products
  add constraint products_price_nonnegative check (price >= 0);

create unique index if not exists product_images_one_primary_idx
  on public.product_images (product_id) where is_primary;

-- Cover the five foreign keys flagged by the advisor, plus the stock query
create index if not exists products_category_idx   on public.products (category_id) where is_active;
create index if not exists products_collection_idx on public.products (collection_id);
create index if not exists products_active_created_idx on public.products (created_at desc) where is_active;
create index if not exists product_images_product_idx on public.product_images (product_id, sort_order);
create index if not exists stock_items_product_status_idx on public.stock_items (product_id, status);
create index if not exists orders_stock_item_idx on public.orders (stock_item_id);

-- Rollback:
--   drop index if exists product_images_one_primary_idx, products_category_idx, products_collection_idx,
--     products_active_created_idx, product_images_product_idx, stock_items_product_status_idx, orders_stock_item_idx;
--   alter table public.products drop constraint products_price_nonnegative;
