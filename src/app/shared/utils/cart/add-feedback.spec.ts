import { CartItem } from '../../models/cart/cart.model';
import { Product } from '../../models/products/products.model';
import { addFeedback } from './add-feedback';

const PIECE: Product = {
  id: 'p1',
  name: 'Aro',
  slug: 'aro',
  description: '',
  price: 1,
  is_customizable: false,
  badge: null,
  category: null,
  collection: null,
  images: [],
};

const line = (source: CartItem['source']): CartItem => ({
  product: PIECE,
  quantity: 3,
  max: 3,
  source,
});

describe('addFeedback', () => {
  it('should say the piece was added and how many there are', () => {
    expect(addFeedback('c1', PIECE, true, [line('stock')])).toEqual({
      cardId: 'c1',
      key: 'cart.add.added',
      params: { name: 'Aro', count: 3 },
    });
  });

  it('should explain the limit by where the line took it from', () => {
    expect(addFeedback('c1', PIECE, false, [line('stock')]).key).toBe('cart.add.limitStock');
    expect(addFeedback('c1', PIECE, false, [line('catalogue')]).key).toBe(
      'cart.add.limitCatalogue',
    );
  });

  it('should blame the stock when nothing could be added at all', () => {
    expect(addFeedback('c1', PIECE, false, [])).toEqual({
      cardId: 'c1',
      key: 'cart.add.limitStock',
      params: { name: 'Aro', count: 0 },
    });
  });
});
