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
    ['a line that is not an object', stored([null])],
    ['a quantity of zero', stored([{ ...line, quantity: 0 }])],
    ['a fractional quantity', stored([{ ...line, quantity: 1.5 }])],
    ['no limit', stored([{ ...line, max: undefined }])],
    ['an unknown source', stored([{ ...line, source: 'tote' }])],
    ['no product', stored([{ ...line, product: undefined }])],
    ['a price written as text', withProduct({ price: '18' })],
    ['a negative price', withProduct({ price: -1 })],
    ['a missing name', withProduct({ name: undefined })],
    ['a missing customisable flag', withProduct({ is_customizable: undefined })],
    ['a badge of the wrong type', withProduct({ badge: 3 })],
    ['a category without slug', withProduct({ category: { name: 'x' } })],
    ['a collection of the wrong type', withProduct({ collection: 'x' })],
    ['images that are not a list', withProduct({ images: null })],
    ['an image without url', withProduct({ images: [{}] })],
    ['the same product twice', stored([line, line])],
  ];

  for (const [name, raw] of broken) {
    it(`should discard ${name}`, () => {
      expect(parseStoredCart(raw)).toBeNull();
    });
  }
});
