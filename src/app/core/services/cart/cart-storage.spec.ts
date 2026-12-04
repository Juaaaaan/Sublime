import { CartItem } from '../../../shared/models/cart/cart.model';
import { parseStoredCart } from './cart-storage';

describe('parseStoredCart', () => {
  const line: CartItem = {
    product: {
      id: 'p1',
      name: 'Colgante de resina',
      slug: 'colgante',
      description: '',
      price: 18.5,
      is_customizable: false,
      badge: 'Nuevo',
      category: { name: 'Collares', slug: 'collares' },
      collection: null,
      images: [{ url: 'a.webp', is_primary: true, sort_order: 0 }],
    },
    quantity: 2,
    max: 3,
    source: 'stock',
  };
  const stored = (lines: unknown, shipping: unknown = 'hand') =>
    JSON.stringify({ lines, shipping });
  const withProduct = (patch: object) =>
    stored([{ ...line, product: { ...line.product, ...patch } }]);

  it('should read back a well formed cart', () => {
    expect(parseStoredCart(stored([line]))).toEqual({ lines: [line], shipping: 'hand' });
  });

  it('should keep a saved quantity within the line limit', () => {
    expect(parseStoredCart(stored([{ ...line, quantity: 9 }]))?.lines[0].quantity).toBe(3);
  });

  const broken: [string, string | null][] = [
    ['nothing saved', null],
    ['not JSON', '{lines'],
    ['a bare value', '7'],
    ['a list', '[]'],
    ['an unknown shipping method', stored([line], 'certified')],
    ['no lines', JSON.stringify({ shipping: 'hand' })],
  ];

  for (const [name, raw] of broken) {
    it(`should discard ${name}`, () => {
      expect(parseStoredCart(raw)).toBeNull();
    });
  }

  const other = { ...line, product: { ...line.product, id: 'p2' } };
  const bad = (patch: object) => ({ ...line, product: { ...line.product, ...patch } });
  const badLines: [string, unknown][] = [
    ['a line that is not an object', null],
    ['a quantity of zero', { ...line, quantity: 0 }],
    ['a fractional quantity', { ...line, quantity: 1.5 }],
    ['no limit', { ...line, max: undefined }],
    ['an unknown source', { ...line, source: 'tote' }],
    ['no product', { ...line, product: undefined }],
    ['a price written as text', bad({ price: '18' })],
    ['a negative price', bad({ price: -1 })],
    ['a missing name', bad({ name: undefined })],
    ['a missing id', bad({ id: undefined })],
  ];

  for (const [name, broke] of badLines) {
    it(`should drop only ${name}`, () => {
      expect(parseStoredCart(stored([broke, other]))?.lines).toEqual([other]);
    });
  }

  it('should keep the first of two lines for the same piece', () => {
    expect(parseStoredCart(stored([line, { ...line, quantity: 1 }, other]))?.lines).toEqual([
      line,
      other,
    ]);
  });

  it('should accept the columns the database leaves null', () => {
    const saved = parseStoredCart(withProduct({ description: null, is_customizable: null }));

    expect(saved?.lines[0].product).toEqual(
      jasmine.objectContaining({ description: '', is_customizable: false }),
    );
  });

  it('should fill in optional data with an unexpected shape', () => {
    const saved = parseStoredCart(
      withProduct({
        slug: null,
        badge: 3,
        category: { name: 'x', slug: null },
        collection: 'x',
        images: [{}, { url: 'b.webp' }],
      }),
    );

    expect(saved?.lines[0].product).toEqual(
      jasmine.objectContaining({
        slug: '',
        badge: null,
        category: { name: 'x', slug: '' },
        collection: null,
        images: [{ url: 'b.webp' } as never],
      }),
    );
    expect(parseStoredCart(withProduct({ images: null }))?.lines[0].product.images).toEqual([]);
  });
});
