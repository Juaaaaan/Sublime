import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

/** Los datos estructurados de `index.html` repiten datos del entorno: aqui no pueden divergir. */
const graph = () => {
  const html = readFileSync('src/index.html', 'utf8');
  const json = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '';
  return JSON.parse(json)['@graph'] as Record<string, unknown>[];
};
const environment = readFileSync('src/environments/environment.prod.ts', 'utf8');
const value = (name: string) => new RegExp(`${name}: '([^']+)'`).exec(environment)?.[1] ?? '';

test('the structured data names the brand and matches the environment', () => {
  const [organization, website] = graph();

  expect(organization['@type']).toBe('Organization');
  expect(organization['name']).toBe('Sublime Craft Art');
  expect(organization['url']).toBe(`${value('appUrl')}/`);
  expect(organization['email']).toBe(value('email'));
  expect(organization['telephone']).toBe(`+${value('whatsappNumber')}`);
  expect(organization['sameAs']).toEqual(['https://www.instagram.com/sublime.craftart/']);
  expect(website['@type']).toBe('WebSite');
  expect(website['name']).toBe('Sublime Craft Art');
});
