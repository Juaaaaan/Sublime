-- PROPOSAL, NOT APPLIED. collections-update. Reviewed and applied by the user, never by code.
-- One product image is stored as a signed Storage address. The web already asks for the public
-- equivalent (getPrimaryImage), so it does not depend on this script; applying it also removes
-- the stored token. Only valid while the bucket is public.

-- Pre-check (read only): the rows the update would change. Keep this output outside the
-- repository: it is what the rollback needs.
select id, url from public.product_images
where url like '%/storage/v1/object/sign/Earrings/%';

update public.product_images
set url = replace(split_part(url, '?', 1), '/storage/v1/object/sign/', '/storage/v1/object/public/')
where url like '%/storage/v1/object/sign/Earrings/%';

-- Rollback: for each row of the pre-check, with its saved values:
--   update public.product_images set url = '<saved url>' where id = '<saved id>';
