import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { ROUTES } from './routes';
import { stubVercelInsights } from './vercel';

/**
 * Change `remove-collections`: la pagina se retiro y su direccion lleva a Joyeria. La
 * redireccion permanente de Vercel solo se ejerce publicada; aqui se comprueba su declaracion
 * y, sobre el servidor construido, la de `app.routes.ts`.
 */
const OLD = '/colecciones';

test.beforeEach(async ({ page }) => {
  await stubVercelInsights(page);
});

test('the old collections address ends on jewellery, with its content', async ({ page }) => {
  await page.goto(OLD, { waitUntil: 'networkidle' });

  await expect(page).toHaveURL(/\/joyeria$/);
  await expect(page.locator('app-jewelry h1')).toBeVisible();
});

for (const [url, ending] of [
  [`${OLD}/`, /\/joyeria$/],
  [`${OLD}?utm_source=ig`, /\/joyeria\?utm_source=ig$/],
  [`${OLD}/?utm_source=ig`, /\/joyeria\?utm_source=ig$/],
] as const) {
  test(`${url} also ends on jewellery and keeps its query`, async ({ page }) => {
    await page.goto(url, { waitUntil: 'networkidle' });

    await expect(page).toHaveURL(ending);
    await expect(page.locator('app-jewelry h1')).toBeVisible();
  });
}

test('the router also redirects the old address without reloading', async ({ page }) => {
  await page.goto('/cuidados', { waitUntil: 'networkidle' });

  await page.evaluate((old) => {
    history.pushState(null, '', old);
    dispatchEvent(new PopStateEvent('popstate'));
  }, OLD);

  await expect(page).toHaveURL(/\/joyeria$/);
  await expect(page.locator('app-jewelry h1')).toBeVisible();
});

test('no page links to the old collections address', async ({ page }) => {
  for (const { path } of ROUTES) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator(`a[href="${OLD}"]`), path).toHaveCount(0);
  }
});

test('Vercel answers the old address with a permanent redirect', () => {
  const { redirects } = JSON.parse(readFileSync('vercel.json', 'utf8'));

  expect(redirects).toEqual([
    { source: OLD, destination: '/joyeria', permanent: true },
    { source: `${OLD}/`, destination: '/joyeria', permanent: true },
  ]);
});
