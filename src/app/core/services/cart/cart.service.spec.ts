import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CART_STORAGE_KEY } from '../../../shared/consts/cart/cart.const';
import { Product } from '../../../shared/models/products/products.model';
import { ShippingService } from '../shipping/shipping.service';
import { CartService } from './cart.service';

describe('CartService', () => {
  function createProduct(id = 'product-1', price = 25): Product {
    return {
      id,
      name: 'Resin pendant',
      slug: 'resin-pendant',
      description: 'Handmade resin pendant',
      price,
      is_customizable: false,
      badge: null,
      category: null,
      collection: null,
      images: [],
    };
  }

  function create(platform = 'browser'): CartService {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: platform }],
    });
    return TestBed.inject(CartService);
  }

  const saved = () => JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? 'null');
  const quantities = (service: CartService) => service.items().map((i) => i.quantity);

  beforeEach(() => localStorage.removeItem(CART_STORAGE_KEY));
  afterEach(() => localStorage.removeItem(CART_STORAGE_KEY));

  describe('lines', () => {
    it('should add a new product and compute item count and total', () => {
      const service = create();

      expect(service.addItem(createProduct())).toBeTrue();

      expect(service.items().length).toBe(1);
      expect(service.itemCount()).toBe(1);
      expect(service.total()).toBe(25);
    });

    it('should increase quantity when the same product is added again', () => {
      const service = create();
      const first = createProduct('product-1', 25);
      const second = createProduct('product-2', 40);

      service.addItem(first);
      service.addItem(second);
      service.addItem(first);

      expect(service.items()).toEqual([
        { product: first, quantity: 2, max: 10, source: 'catalogue' },
        { product: second, quantity: 1, max: 10, source: 'catalogue' },
      ]);
      expect(service.itemCount()).toBe(3);
      expect(service.total()).toBe(90);
    });

    it('should total to whole cents', () => {
      const service = create();

      service.addItem(createProduct('a', 0.1));
      service.addItem(createProduct('b', 0.2));

      expect(service.total()).toBe(0.3);
    });

    it('should total prices that add up to the free shipping threshold exactly', () => {
      const service = create();

      service.addItem(createProduct('a', 14.1));
      service.addItem(createProduct('b', 20.2));
      service.addItem(createProduct('c', 10.7));

      expect(service.total()).toBe(45);
      expect(TestBed.inject(ShippingService).calculateCost('mainland', service.total())).toBe(0);
    });

    it('should remove an item from the cart', () => {
      const service = create();
      service.addItem(createProduct('product-1', 25));
      service.addItem(createProduct('product-2', 40));

      service.removeItem('product-1');

      expect(service.items().map((i) => i.product.id)).toEqual(['product-2']);
      expect(service.total()).toBe(40);
    });

    it('should update a quantity and remove the line at zero or less', () => {
      const service = create();
      service.addItem(createProduct());

      service.updateQuantity('product-1', 3);
      expect(service.total()).toBe(75);

      service.updateQuantity('product-1', Number.NaN);
      expect(quantities(service)).toEqual([3]);

      service.updateQuantity('product-1', 0);
      expect(service.items()).toEqual([]);
    });

    it('should empty the cart and keep the shipping method', () => {
      const service = create();
      service.addItem(createProduct());
      service.setShipping('hand');

      service.clear();

      expect(service.items()).toEqual([]);
      expect(service.total()).toBe(0);
      expect(service.shipping()).toBe('hand');
    });

    it('should ship to the mainland by default', () => {
      expect(create().shipping()).toBe('mainland');
    });
  });

  describe('line limit', () => {
    it('should stop a made to order line at ten units', () => {
      const service = create();
      for (let i = 0; i < 10; i++) service.addItem(createProduct());

      expect(service.addItem(createProduct())).toBeFalse();
      service.updateQuantity('product-1', 25);

      expect(quantities(service)).toEqual([10]);
    });

    it('should not take more units than the stock holds', () => {
      const service = create();
      const product = createProduct();

      expect(service.addStockItem(product, 2)).toBeTrue();
      expect(service.addStockItem(product, 2)).toBeTrue();
      expect(service.addStockItem(product, 2)).toBeFalse();
      service.updateQuantity(product.id, 7);

      expect(service.items()).toEqual([{ product, quantity: 2, max: 2, source: 'stock' }]);
    });

    it('should add nothing when no unit is left', () => {
      const service = create();

      expect(service.addStockItem(createProduct(), 0)).toBeFalse();
      expect(service.items()).toEqual([]);
    });

    it('should keep the stock limit when the same piece is added as made to order', () => {
      const service = create();
      service.addStockItem(createProduct(), 1);

      expect(service.addItem(createProduct())).toBeFalse();

      expect(service.items()[0]).toEqual(jasmine.objectContaining({ quantity: 1, max: 1 }));
    });

    it('should tighten a made to order line when it is added from stock', () => {
      const service = create();
      service.addItem(createProduct());
      service.updateQuantity('product-1', 4);

      expect(service.addStockItem(createProduct(), 2)).toBeFalse();

      expect(service.items()[0]).toEqual(
        jasmine.objectContaining({ quantity: 2, max: 2, source: 'stock' }),
      );
    });
  });

  describe('persistence', () => {
    it('should save every change', () => {
      const service = create();

      service.addItem(createProduct());
      expect(saved().lines.length).toBe(1);
      service.updateQuantity('product-1', 4);
      expect(saved().lines[0].quantity).toBe(4);
      service.setShipping('hand');
      expect(saved().shipping).toBe('hand');
      service.removeItem('product-1');
      expect(saved()).toEqual({ lines: [], shipping: 'hand' });
    });

    it('should bring back the lines and the method after a reload, once rendered', () => {
      const before = create();
      before.addStockItem(createProduct(), 3);
      before.setShipping('hand');

      const after = create();
      expect(after.restored()).toBeFalse();
      expect(after.items()).toEqual([]);

      TestBed.tick();

      expect(after.restored()).toBeTrue();
      expect(after.items()).toEqual(before.items());
      expect(after.shipping()).toBe('hand');
    });

    it('should not overwrite the saved cart with a change made before reading it', () => {
      create().addItem(createProduct('product-1'));

      const after = create();
      after.addItem(createProduct('product-2'));

      expect(saved().lines.length).toBe(2);
    });

    it('should start empty over unreadable data', () => {
      localStorage.setItem(CART_STORAGE_KEY, '{broken');
      const service = create();

      service.restore();

      expect(service.restored()).toBeTrue();
      expect(service.items()).toEqual([]);
      expect(service.shipping()).toBe('mainland');
    });

    it('should keep working in memory when the storage is blocked', () => {
      spyOn(Storage.prototype, 'getItem').and.throwError('SecurityError');
      spyOn(Storage.prototype, 'setItem').and.throwError('QuotaExceededError');
      const service = create();

      service.addItem(createProduct());

      expect(service.restored()).toBeTrue();
      expect(service.itemCount()).toBe(1);
    });

    const otherTab = (value: string | null, key: string | null = CART_STORAGE_KEY) => {
      if (value === null) localStorage.removeItem(CART_STORAGE_KEY);
      else localStorage.setItem(CART_STORAGE_KEY, value);
      window.dispatchEvent(new StorageEvent('storage', { key }));
    };

    it('should follow what another tab saves, including an emptied cart', () => {
      const service = create();
      service.addItem(createProduct('product-1'));
      const mine = localStorage.getItem(CART_STORAGE_KEY)!;
      const theirs = JSON.parse(mine);
      theirs.lines[0].quantity = 3;
      theirs.shipping = 'hand';

      otherTab(JSON.stringify(theirs));
      expect(service.itemCount()).toBe(3);
      expect(service.shipping()).toBe('hand');

      otherTab(JSON.stringify({ lines: [], shipping: 'hand' }));
      expect(service.items()).toEqual([]);

      otherTab(mine);
      otherTab(null, null);
      expect(service.items()).toEqual([]);
    });

    it('should ignore other keys, and anything before the saved cart is read', () => {
      const service = create();
      const saved = JSON.stringify({ lines: [], shipping: 'hand' });

      otherTab(saved);
      expect(service.restored()).toBeFalse();

      service.addItem(createProduct());
      otherTab(saved, 'something.else');
      expect(service.itemCount()).toBe(1);
    });

    it('should stop listening when it is destroyed', () => {
      const service = create();
      service.addItem(createProduct());

      TestBed.resetTestingModule();
      otherTab(JSON.stringify({ lines: [], shipping: 'hand' }));

      expect(service.itemCount()).toBe(1);
    });

    it('should never touch the storage on the server', () => {
      const read = spyOn(Storage.prototype, 'getItem').and.callThrough();
      const write = spyOn(Storage.prototype, 'setItem').and.callThrough();
      const service = create('server');

      TestBed.tick();
      service.restore();
      service.addItem(createProduct());

      expect(service.restored()).toBeFalse();
      expect(read).not.toHaveBeenCalledWith(CART_STORAGE_KEY);
      expect(write).not.toHaveBeenCalled();
    });
  });
});
