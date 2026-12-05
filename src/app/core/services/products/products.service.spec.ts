import { TestBed } from '@angular/core/testing';

import { ProductsService } from './products.service';
import { SupabaseService } from '../supabase/supabase.service';
import { Product, StockItem } from '../../../shared/models/products/products.model';

interface QueryResult {
  data: unknown;
  error: { message: string } | null;
}

/**
 * Minimal chainable stub of the Supabase query builder: every builder method
 * returns the builder itself, and awaiting it resolves to the given result.
 */
function createMockClient(result: QueryResult) {
  const builder: Record<string, unknown> = {};
  const chain = () => builder;

  for (const method of ['select', 'eq', 'order', 'limit']) {
    builder[method] = jasmine.createSpy(method).and.callFake(chain);
  }
  builder['then'] = (resolve: (value: QueryResult) => unknown) =>
    Promise.resolve(result).then(resolve);

  return { from: jasmine.createSpy('from').and.callFake(chain) };
}

let lastClient: ReturnType<typeof createMockClient>;

function createService(result: QueryResult): ProductsService {
  TestBed.resetTestingModule();
  lastClient = createMockClient(result);
  TestBed.configureTestingModule({
    providers: [{ provide: SupabaseService, useValue: { client: lastClient } }],
  });
  return TestBed.inject(ProductsService);
}

const mockProduct: Product = {
  id: 'mock',
  name: 'mock',
  slug: 'mock',
  description: 'mock',
  price: 0,
  is_customizable: false,
  badge: null,
  category: null,
  collection: null,
  images: [],
};

describe('ProductsService', () => {
  it('should be created', () => {
    expect(createService({ data: [], error: null })).toBeTruthy();
  });

  describe('getFeaturedProducts', () => {
    it('should return the products with their images sorted by sort_order', async () => {
      const service = createService({
        data: [
          {
            ...mockProduct,
            images: [
              { url: 'b.jpg', is_primary: false, sort_order: 2 },
              { url: 'a.jpg', is_primary: false, sort_order: 1 },
            ],
          },
        ],
        error: null,
      });

      const products = await service.getFeaturedProducts();

      expect(Array.isArray(products)).toBe(true);
      expect(products.length).toBe(1);
      expect(products[0].images.map((i) => i.url)).toEqual(['a.jpg', 'b.jpg']);
    });

    /**
     * D-5: devolver `[]` ante error hacia que una caida de Supabase se viera igual que un
     * catalogo vacio. Ahora lanza, y es «Latest Release» quien decide como contarlo.
     */
    it('should throw when supabase returns an error, instead of looking empty', async () => {
      const service = createService({ data: null, error: { message: 'test error' } });

      await expectAsync(service.getFeaturedProducts()).toBeRejectedWithError('test error');
    });

    it('should return an empty array when the catalogue really has no products', async () => {
      const service = createService({ data: [], error: null });

      expect(await service.getFeaturedProducts()).toEqual([]);
    });
  });

  describe('getAvailableStock', () => {
    it('should return a list of available stock items', async () => {
      const stockItem: StockItem = { id: 'stock-1', status: 'available', product: mockProduct };
      const service = createService({ data: [stockItem], error: null });

      const stockItems = await service.getAvailableStock();

      expect(Array.isArray(stockItems)).toBe(true);
      expect(stockItems).toEqual([stockItem]);
    });

    it('should normalise the product of each unit: images by sort_order and a missing badge as null', async () => {
      const images = [
        { url: 'b.jpg', is_primary: false, sort_order: 2 },
        { url: 'a.jpg', is_primary: false, sort_order: 1 },
      ];
      const noBadge: Partial<Product> = { ...mockProduct, images };
      delete noBadge.badge;
      const service = createService({
        data: [{ id: 'stock-2', status: 'available', product: noBadge }],
        error: null,
      });

      const [item] = await service.getAvailableStock();

      expect(item.id).toBe('stock-2');
      expect(item.product.images.map((i) => i.url)).toEqual(['a.jpg', 'b.jpg']);
      expect(item.product.badge).toBeNull();
    });

    it('should throw when supabase returns an error, instead of looking like an empty shelf', async () => {
      const service = createService({ data: null, error: { message: 'test error' } });

      await expectAsync(service.getAvailableStock()).toBeRejectedWithError('test error');
    });
  });

  describe('normalizeProduct', () => {
    it('should not mutate the images array it receives when sorting', async () => {
      const images = [
        { url: 'b.jpg', is_primary: false, sort_order: 2 },
        { url: 'a.jpg', is_primary: false, sort_order: 1 },
      ];
      const service = createService({ data: [{ ...mockProduct, images }], error: null });

      const [product] = await service.getFeaturedProducts();

      expect(product.images.map((i) => i.url)).toEqual(['a.jpg', 'b.jpg']);
      expect(images.map((i) => i.url)).toEqual(['b.jpg', 'a.jpg']);
    });

    it('should fill in the columns the database leaves null', async () => {
      const row = { ...mockProduct, description: null, is_customizable: null };
      const service = createService({ data: [row], error: null });

      const [product] = await service.getAllProducts();

      expect(product.description).toBe('');
      expect(product.is_customizable).toBeFalse();
    });

    it('should expose a missing badge as null', async () => {
      const row: Partial<Product> = { ...mockProduct };
      delete row.badge;
      const service = createService({ data: [row], error: null });

      const [product] = await service.getFeaturedProducts();

      expect(product.badge).toBeNull();
    });

    it('should select explicit columns instead of *', async () => {
      const service = createService({ data: [], error: null });

      await service.getFeaturedProducts();

      const columns = lastClient.from.calls.mostRecent().returnValue as {
        select: jasmine.Spy;
      };
      const query = columns.select.calls.mostRecent().args[0] as string;
      expect(query).not.toMatch(/(^|[\s,])\*(\s*,)/);
      expect(query).toContain('badge');
    });
  });

  describe('getAllProducts', () => {
    it('should read active products newest first, with no category filter', async () => {
      const service = createService({ data: [mockProduct, mockProduct], error: null });

      const products = await service.getAllProducts();

      const builder = lastClient.from.calls.mostRecent().returnValue as {
        eq: jasmine.Spy;
        order: jasmine.Spy;
        limit: jasmine.Spy;
      };
      expect(lastClient.from).toHaveBeenCalledWith('products');
      expect(builder.eq).toHaveBeenCalledTimes(1);
      expect(builder.eq).toHaveBeenCalledWith('is_active', true);
      expect(builder.order).toHaveBeenCalledWith('created_at', { ascending: false });
      expect(builder.limit).not.toHaveBeenCalled();
      expect(products.length).toBe(2);
    });

    it('should return an empty array when there are no pieces', async () => {
      const service = createService({ data: [], error: null });

      expect(await service.getAllProducts()).toEqual([]);
    });

    it('should throw when supabase returns an error', async () => {
      const service = createService({ data: null, error: { message: 'test error' } });

      await expectAsync(service.getAllProducts()).toBeRejectedWithError('test error');
    });

    it('should sort images without mutating the array it receives', async () => {
      const images = [
        { url: 'b.jpg', is_primary: false, sort_order: 2 },
        { url: 'a.jpg', is_primary: false, sort_order: 1 },
      ];
      const service = createService({ data: [{ ...mockProduct, images }], error: null });

      const [product] = await service.getAllProducts();

      expect(product.images.map((i) => i.url)).toEqual(['a.jpg', 'b.jpg']);
      expect(images.map((i) => i.url)).toEqual(['b.jpg', 'a.jpg']);
    });
  });

  describe('getProductsByCategory', () => {
    it('should filter by active products and by category slug', async () => {
      const service = createService({ data: [mockProduct], error: null });

      const products = await service.getProductsByCategory('earcuff');

      const builder = lastClient.from.calls.mostRecent().returnValue as { eq: jasmine.Spy };
      expect(lastClient.from).toHaveBeenCalledWith('products');
      expect(builder.eq).toHaveBeenCalledWith('is_active', true);
      expect(builder.eq).toHaveBeenCalledWith('category.slug', 'earcuff');
      expect(products.length).toBe(1);
    });

    it('should apply the limit only when one is given', async () => {
      const service = createService({ data: [], error: null });
      await service.getProductsByCategory('earcuff', 4);
      const withLimit = lastClient.from.calls.mostRecent().returnValue as { limit: jasmine.Spy };
      expect(withLimit.limit).toHaveBeenCalledWith(4);

      await service.getProductsByCategory('earcuff');
      const withoutLimit = lastClient.from.calls.mostRecent().returnValue as {
        limit: jasmine.Spy;
      };
      expect(withoutLimit.limit).toHaveBeenCalledTimes(1);
    });

    it('should return an empty array for a category without pieces', async () => {
      const service = createService({ data: [], error: null });

      expect(await service.getProductsByCategory('chokers')).toEqual([]);
    });

    it('should throw when supabase returns an error', async () => {
      const service = createService({ data: null, error: { message: 'test error' } });

      await expectAsync(service.getProductsByCategory('earcuff')).toBeRejectedWithError(
        'test error',
      );
    });
  });

  describe('getCollectionsWithProducts', () => {
    const row = (id: string, products: unknown[]) => ({
      id,
      name: id,
      slug: id,
      description: id,
      products,
    });

    it('should read only active collections and active pieces', async () => {
      const service = createService({ data: [], error: null });

      await service.getCollectionsWithProducts();

      const builder = lastClient.from.calls.mostRecent().returnValue as {
        select: jasmine.Spy;
        eq: jasmine.Spy;
      };
      expect(lastClient.from).toHaveBeenCalledWith('collections');
      expect(builder.eq.calls.allArgs()).toEqual([
        ['is_active', true],
        ['products.is_active', true],
      ]);
      const query = builder.select.calls.mostRecent().args[0] as string;
      expect(query).toContain('id, name, slug, description, products(');
      expect(query).not.toContain('description_es');
    });

    it('should order collections oldest first then by name, and pieces newest first then by name', async () => {
      const service = createService({ data: [], error: null });

      await service.getCollectionsWithProducts();

      const builder = lastClient.from.calls.mostRecent().returnValue as { order: jasmine.Spy };
      expect(builder.order.calls.allArgs()).toEqual([
        ['created_at', { ascending: true }],
        ['name', { ascending: true }],
        ['created_at', { referencedTable: 'products', ascending: false }],
        ['name', { referencedTable: 'products', ascending: true }],
      ]);
    });

    it('should drop collections without pieces and keep the order received', async () => {
      const service = createService({
        data: [row('b', [mockProduct]), row('empty', []), row('a', [mockProduct])],
        error: null,
      });

      const collections = await service.getCollectionsWithProducts();

      expect(collections.map((c) => c.slug)).toEqual(['b', 'a']);
    });

    it('should normalise the pieces and a null description', async () => {
      const piece = {
        ...mockProduct,
        description: null,
        images: [
          { url: 'b.jpg', is_primary: false, sort_order: 2 },
          { url: 'a.jpg', is_primary: false, sort_order: 1 },
        ],
      };
      const service = createService({
        data: [{ ...row('a', [piece]), description: null }],
        error: null,
      });

      const [collection] = await service.getCollectionsWithProducts();

      expect(collection.description).toBe('');
      expect(collection.products[0].description).toBe('');
      expect(collection.products[0].images.map((i) => i.url)).toEqual(['a.jpg', 'b.jpg']);
    });

    it('should throw when supabase returns an error', async () => {
      const service = createService({ data: null, error: { message: 'test error' } });

      await expectAsync(service.getCollectionsWithProducts()).toBeRejectedWithError('test error');
    });
  });

  describe('getCategories', () => {
    it('should list categories ordered by sort_order', async () => {
      const categories = [
        { name: 'A', slug: 'a', sort_order: 10 },
        { name: 'B', slug: 'b', sort_order: 20 },
      ];
      const service = createService({ data: categories, error: null });

      const result = await service.getCategories();

      const builder = lastClient.from.calls.mostRecent().returnValue as { order: jasmine.Spy };
      expect(lastClient.from).toHaveBeenCalledWith('categories');
      expect(builder.order).toHaveBeenCalledWith('sort_order', { ascending: true });
      expect(result).toEqual(categories);
    });

    it('should throw when supabase returns an error', async () => {
      const service = createService({ data: null, error: { message: 'test error' } });

      await expectAsync(service.getCategories()).toBeRejectedWithError('test error');
    });
  });

  describe('getPrimaryImage', () => {
    let service: ProductsService;

    beforeEach(() => {
      service = createService({ data: [], error: null });
    });

    it('should return the primary image URL of a product', () => {
      const product = {
        ...mockProduct,
        images: [
          { url: 'image1.jpg', is_primary: false, sort_order: 2 },
          { url: 'image2.jpg', is_primary: true, sort_order: 1 },
        ],
      };

      expect(service.getPrimaryImage(product)).toBe('image2.jpg');
    });

    it('should return the first image URL if no primary image is set', () => {
      const product = {
        ...mockProduct,
        images: [
          { url: 'image1.jpg', is_primary: false, sort_order: 2 },
          { url: 'image2.jpg', is_primary: false, sort_order: 1 },
        ],
      };

      expect(service.getPrimaryImage(product)).toBe('image1.jpg');
    });

    const imageAt = (url: string) => ({
      ...mockProduct,
      images: [{ url, is_primary: true, sort_order: 1 }],
    });

    it('should turn a signed Storage address into its public one, without the token', () => {
      const product = imageAt(
        'https://storage.example/storage/v1/object/sign/Bucket/piece.jpg?token=abc',
      );

      expect(service.getPrimaryImage(product)).toBe(
        'https://storage.example/storage/v1/object/public/Bucket/piece.jpg',
      );
    });

    it('should leave a public or external address as it is', () => {
      for (const url of [
        'https://storage.example/storage/v1/object/public/Bucket/piece.jpg',
        'https://images.example/sign/piece.jpg?w=800',
      ]) {
        expect(service.getPrimaryImage(imageAt(url))).toBe(url);
      }
    });

    it('should strip the token query param from the image URL', () => {
      const product = {
        ...mockProduct,
        images: [{ url: 'image1.jpg?token=abc', is_primary: true, sort_order: 1 }],
      };

      expect(service.getPrimaryImage(product)).toBe('image1.jpg');
    });

    it('should return an empty string if there are no images', () => {
      expect(service.getPrimaryImage({ ...mockProduct, images: [] })).toBe('');
    });
  });
});
