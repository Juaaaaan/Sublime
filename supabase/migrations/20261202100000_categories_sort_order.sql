-- APPLIED IN PRODUCTION BY THE USER (2026-12-02). catalog-data-model, SQL 1. Reviewed and applied by the user, never by code.
alter table public.categories add column if not exists sort_order integer not null default 0;

insert into public.categories (name, slug, sort_order) values
  ('Pendientes', 'pendientes', 10),
  ('Colgantes',  'colgantes',  20),
  ('Pulseras',   'pulseras',   30),
  ('Earcuff',    'earcuff',    40),
  ('Chokers',    'chokers',    50)
on conflict (slug) do update set sort_order = excluded.sort_order;

update public.categories set sort_order = 60 where slug = 'anillos';
update public.categories set sort_order = 70 where slug = 'llaveros';

-- Rollback:
--   delete from public.categories where slug in ('earcuff','chokers');  -- only if they have no products
--   alter table public.categories drop column sort_order;
