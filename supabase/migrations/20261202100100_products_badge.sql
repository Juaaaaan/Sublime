-- APPLIED IN PRODUCTION BY THE USER (2026-12-02). catalog-data-model, SQL 1b (B1: jewellery carries a badge). Must run after SQL 1.
alter table public.products add column if not exists badge text
  check (badge is null or (char_length(badge) between 1 and 24));

-- Rollback: alter table public.products drop column badge;
