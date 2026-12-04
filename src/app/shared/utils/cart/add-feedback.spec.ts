import { CartItem } from '../../models/cart/cart.model';
import { Product } from '../../models/products/products.model';
import { addFeedback, currentFeedback } from './add-feedback';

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
    const saved = line('stock');

    expect(addFeedback(PIECE, true, [saved])).toEqual({
      key: 'cart.add.added',
      params: { name: 'Aro', count: 3 },
      line: saved,
    });
  });

  it('should explain the limit by where the line took it from', () => {
    expect(addFeedback(PIECE, false, [line('stock')]).key).toBe('cart.add.limitStock');
    expect(addFeedback(PIECE, false, [line('catalogue')]).key).toBe('cart.add.limitCatalogue');
  });

  it('should blame the stock when nothing could be added at all', () => {
    expect(addFeedback(PIECE, false, [])).toEqual({
      key: 'cart.add.limitStock',
      params: { name: 'Aro', count: 0 },
      line: undefined,
    });
  });

  it('should stop being current once its line changes or goes', () => {
    const saved = line('stock');
    const feedback = addFeedback(PIECE, true, [saved]);

    expect(currentFeedback(feedback, [saved])).toBe(feedback);
    expect(currentFeedback(feedback, [{ ...saved, quantity: 2 }])).toBeNull();
    expect(currentFeedback(feedback, [])).toBeNull();
    expect(currentFeedback(addFeedback(PIECE, false, []), [])).toBeNull();
    expect(currentFeedback(null, [saved])).toBeNull();
  });
});
