/**
 * Guardian de `catalog-data-model` (D-9): los specs de catalogo corren sin red y con datos de
 * prueba propios. Fallan aqui si alguno afirma nombres del seed de produccion o enlaza a
 * `picsum.photos` / `supabase.co`, para que un test atado a datos remotos no vuelva en silencio.
 *
 * Un spec no puede leer el sistema de ficheros desde el navegador, asi que lee el paquete
 * compilado de cada spec de catalogo (`/base/spec-app-<ruta>.spec.js`, el que sirve Karma), que
 * conserva los literales tal cual. Si el spec no forma parte de la ejecucion (p. ej. con
 * `--include`), ese caso queda pendiente; en `npm test` entran todos.
 *
 * Los literales prohibidos se construyen por partes: si no, este mismo fichero los contendria.
 */
const FORBIDDEN: readonly string[] = [
  ['Anillo', 'Geometric Clarity'].join(' '),
  ['Colgante', 'Nebula Drift'].join(' '),
  ['Llavero', 'Petal Garden'].join(' '),
  ['Pendientes', 'Botanical Drops'].join(' '),
  ['Pulsera', 'Copper Current'].join(' '),
  ['picsum', 'photos'].join('.'),
  ['supabase', 'co'].join('.'),
];

const CATALOG_SPEC_BUNDLES: readonly string[] = [
  'core-services-products-products.service',
  'core-services-products-catalog-data-model',
  'core-services-cart-cart.service',
  'features-stock-stock',
  'features-home-components-featured-products-featured-products',
  'shared-components-product-card-product-card',
  'shared-components-cart-drawer-cart-drawer',
  'features-jewelry-components-jewelry-card-jewelry-card',
  'features-jewelry-jewelry',
];

async function readBundle(name: string): Promise<string | null> {
  const response = await fetch(`/base/spec-app-${name}.spec.js`);
  return response.ok ? response.text() : null;
}

describe('catalogue spec fixtures', () => {
  for (const name of CATALOG_SPEC_BUNDLES) {
    it(`${name} spec contains no production seed names nor remote hosts`, async () => {
      const source = await readBundle(name);
      if (source === null) {
        pending('spec not part of this run');
        return;
      }
      const found = FORBIDDEN.filter((needle) => source.includes(needle));
      expect(found).toEqual([]);
    });
  }
});
