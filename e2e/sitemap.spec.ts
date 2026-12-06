import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import * as ts from 'typescript';

/**
 * Tarea 1.4 del change `seo-a11y-polish`: el sitemap y `robots.txt` dicen lo mismo que las
 * rutas. Es un spec de Playwright (Node, sin navegador) y no de Karma porque los specs de
 * Karma corren en el navegador y no pueden leer `public/`; mismo motivo que `test:ssr`.
 *
 * Las rutas indexables son las de `app.routes.ts` con `data.seo` y sin `noindex`: una ruta
 * nueva sin entrada en el sitemap, o `/carrito` dentro de él, hace fallar el test.
 */

const ORIGIN = 'https://www.sublimecraftart.es';

/** Valor literal de una propiedad de un objeto (`path: 'x'`), o `undefined` si no es literal. */
function property(node: ts.ObjectLiteralExpression, name: string): ts.Expression | undefined {
  const found = node.properties.find((p): p is ts.PropertyAssignment =>
    ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))
      ? p.name.text === name
      : false,
  );

  return found?.initializer;
}

/**
 * Recorre el arbol de `routes` en `app.routes.ts` con el compilador de TypeScript: no se puede
 * importar el fichero (arrastra `LayoutComponent` y Playwright no compila componentes de
 * Angular) y un regex no entiende el anidamiento de `children` ni el orden de las claves.
 * Cada ruta con `data.seo` y sin `data.noindex: true` es indexable; su ruta es la suma de los
 * `path` de sus padres.
 */
function indexablePaths(): string[] {
  const file = 'src/app/app.routes.ts';
  const tree = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const found: string[] = [];

  const visit = (route: ts.ObjectLiteralExpression, parent: string): void => {
    const segment = property(route, 'path');
    const here = [parent, segment && ts.isStringLiteralLike(segment) ? segment.text : '']
      .filter(Boolean)
      .join('/');

    const data = property(route, 'data');
    if (data && ts.isObjectLiteralExpression(data) && property(data, 'seo')) {
      const noindex = property(data, 'noindex');
      if (noindex?.kind !== ts.SyntaxKind.TrueKeyword) found.push(`/${here}`);
    }

    const children = property(route, 'children');
    if (children && ts.isArrayLiteralExpression(children)) {
      for (const child of children.elements) {
        if (ts.isObjectLiteralExpression(child)) visit(child, here);
      }
    }
  };

  const declaration = tree.statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => [...statement.declarationList.declarations])
    .find((d) => ts.isIdentifier(d.name) && d.name.text === 'routes');

  if (!declaration?.initializer || !ts.isArrayLiteralExpression(declaration.initializer)) {
    throw new Error('app.routes.ts: no se encontro `const routes = [...]`');
  }
  for (const route of declaration.initializer.elements) {
    if (ts.isObjectLiteralExpression(route)) visit(route, '');
  }

  return found;
}

const sitemapPaths = () =>
  [...readFileSync('public/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].replace(ORIGIN, '').replace(/^$/, '/'),
  );

test('the sitemap lists exactly the indexable routes', () => {
  const expected = indexablePaths();
  expect(expected.length).toBeGreaterThan(8);
  expect(expected).toContain('/talleres');
  expect(expected).not.toContain('/carrito');
  expect(sitemapPaths().sort()).toEqual(expected.sort());
});

test('the sitemap does not list the cart', () => {
  expect(readFileSync('public/sitemap.xml', 'utf8')).not.toContain('/carrito');
});

test('robots.txt allows crawling and points at the sitemap', () => {
  const robots = readFileSync('public/robots.txt', 'utf8');
  expect(robots).toMatch(/^Allow: \/$/m);
  expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
});
