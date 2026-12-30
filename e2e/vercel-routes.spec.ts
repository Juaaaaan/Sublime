import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

interface Route {
  src?: string;
  handle?: string;
  status?: number;
  dest?: string;
  headers?: Record<string, string>;
}

/**
 * Vercel detecta Angular y añade al final `/(.*)` → `/index.html`, también con `framework: null`.
 * La regla de 404 tiene que ir en `routes`, que se evalúan antes.
 */
const { routes } = JSON.parse(readFileSync('vercel.json', 'utf8')) as { routes: Route[] };

test('an unknown address ends in 404.html once no file matches', () => {
  expect(routes.at(-2)).toEqual({ handle: 'filesystem' });
  expect(routes.at(-1)).toEqual({ src: '/.*', status: 404, dest: '/404.html' });
});

test('the retired collections page still redirects', () => {
  const [redirect] = routes;
  const src = new RegExp(redirect.src ?? '(?!)');

  expect(src.test('/colecciones')).toBe(true);
  expect(src.test('/colecciones/')).toBe(true);
  expect(redirect.status).toBe(308);
  expect(redirect.headers).toEqual({ Location: '/joyeria' });
});
