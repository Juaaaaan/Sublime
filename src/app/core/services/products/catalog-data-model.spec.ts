import { TestBed } from '@angular/core/testing';

import { ProductsService } from './products.service';
import { SupabaseService } from '../supabase/supabase.service';
import { Category, Product } from '../../../shared/models/products/products.model';

/**
 * Contrato del cliente con `catalog-data-model`: un caso por escenario del spec que se puede
 * comprobar sin base de datos. Los de longitud de insignia, RLS y privilegios son de la base y
 * los comprueba quien aplica el SQL. Los nombres repiten los del escenario.
 */
interface QueryResult {
  data: unknown;
  error: { message: string } | null;
}

function createMockClient(result: QueryResult) {
  const builder: Record<string, unknown> = {};
  const chain = () => builder;
  for (const method of ['select', 'eq', 'order', 'limit']) {
    builder[method] = jasmine.createSpy(method).and.callFake(chain);
  }
  builder['then'] = (resolve: (value: QueryResult) => unknown) =>
    Promise.resolve(result).then(resolve);
  return { builder, from: jasmine.createSpy('from').and.callFake(chain) };
}

function setup(result: QueryResult) {
  const client = createMockClient(result);
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [{ provide: SupabaseService, useValue: { client } }],
  });
  return { service: TestBed.inject(ProductsService), client };
}

const piece: Product = {
  id: 'p1',
  name: 'piece',
  slug: 'piece',
  description: 'piece',
  price: 1,
  is_customizable: false,
  badge: null,
  category: null,
  collection: null,
  images: [],
};

describe('catalog-data-model: the catalogue covers every category the design shows', () => {
  it('A jewellery category is requested by slug', async () => {
    const { service, client } = setup({ data: [piece], error: null });

    const products = await service.getProductsByCategory('earcuff');

    expect(client.from).toHaveBeenCalledWith('products');
    expect(client.builder['eq']).toHaveBeenCalledWith('is_active', true);
    expect(client.builder['eq']).toHaveBeenCalledWith('category.slug', 'earcuff');
    expect(products).toEqual([piece]);
  });

  it('A jewellery category without pieces gives an empty list, not an error', async () => {
    const { service } = setup({ data: [], error: null });

    expect(await service.getProductsByCategory('earcuff')).toEqual([]);
  });

  it('Categories are shown in a defined order', async () => {
    const categories: Category[] = [
      { name: 'Pendientes', slug: 'pendientes', sort_order: 10 },
      { name: 'Colgantes', slug: 'colgantes', sort_order: 20 },
    ];
    const { service, client } = setup({ data: categories, error: null });

    const result = await service.getCategories();

    expect(client.builder['order']).toHaveBeenCalledWith('sort_order', { ascending: true });
    expect(result.map((c) => c.slug)).toEqual(['pendientes', 'colgantes']);
  });

  it('Tote bags are not catalogue rows', async () => {
    const { service, client } = setup({ data: [], error: null });

    await service.getCategories();
    await service.getFeaturedProducts();

    const tables = client.from.calls.allArgs().map((args) => args[0]);
    expect(tables).toEqual(['categories', 'products']);
    const eqArgs = (client.builder['eq'] as jasmine.Spy).calls.allArgs().flat();
    expect(eqArgs).not.toContain('tote-bags');
    expect((service as unknown as Record<string, unknown>)['getToteBags']).toBeUndefined();
  });
});

describe('catalog-data-model: a jewellery piece may carry a badge', () => {
  it('Piece with a badge', async () => {
    const { service } = setup({ data: [{ ...piece, badge: 'Edición Especial' }], error: null });

    const [product] = await service.getFeaturedProducts();

    expect(product.badge).toBe('Edición Especial');
  });

  it('Piece without a badge', async () => {
    const row: Partial<Product> = { ...piece };
    delete row.badge;
    const { service } = setup({ data: [row, { ...piece, badge: null }], error: null });

    const products = await service.getFeaturedProducts();

    for (const product of products) {
      expect(product.badge).toBeNull();
    }
  });
});

describe('catalog-data-model: signed image addresses are served from their public address', () => {
  const imageAt = (url: string): Product => ({
    ...piece,
    images: [{ url, is_primary: true, sort_order: 1 }],
  });

  it('Signed address', () => {
    const { service } = setup({ data: [], error: null });

    const url = service.getPrimaryImage(
      imageAt('https://storage.example/storage/v1/object/sign/Bucket/piece.jpg?token=abc'),
    );

    expect(url).toBe('https://storage.example/storage/v1/object/public/Bucket/piece.jpg');
  });

  it('Other address', () => {
    const { service } = setup({ data: [], error: null });
    const external = 'https://images.example/piece.jpg';
    const published = 'https://storage.example/storage/v1/object/public/Bucket/piece.jpg';

    expect(service.getPrimaryImage(imageAt(external))).toBe(external);
    expect(service.getPrimaryImage(imageAt(published))).toBe(published);
  });
});

describe('catalog-data-model: availability is stated per unit for unique pieces', () => {
  it('Query failure is distinguishable from an empty shelf', async () => {
    const failing = setup({ data: null, error: { message: 'down' } });
    await expectAsync(failing.service.getAvailableStock()).toBeRejectedWithError('down');

    const empty = setup({ data: [], error: null });
    expect(await empty.service.getAvailableStock()).toEqual([]);
  });
});
