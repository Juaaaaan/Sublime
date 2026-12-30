import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { TOTE_BAGS, toteCartProduct } from '../../../shared/consts/totes/tote-bags.const';
import { CART_STORAGE_KEY } from '../../../shared/consts/cart/cart.const';
import { Product, StockItem } from '../../../shared/models/products/products.model';
import { ProductsService } from '../products/products.service';
import { CartRevalidationService } from './cart-revalidation.service';
import { CartService } from './cart.service';

describe('CartRevalidationService', () => {
  let products: jasmine.SpyObj<ProductsService>;
  let cart: CartService;
  let service: CartRevalidationService;

  function product(id: string, price = 20, name = `Piece ${id}`): Product {
    return {
      id,
      name,
      slug: id,
      description: '',
      price,
      is_customizable: false,
      badge: null,
      category: null,
      collection: null,
      images: [],
    };
  }

  const units = (piece: Product, count: number): StockItem[] =>
    Array.from({ length: count }, (_, i) => ({
      id: `${piece.id}-${i}`,
      status: 'available',
      product: piece,
    }));

  function setUp(platform = 'browser'): void {
    products = jasmine.createSpyObj<ProductsService>('ProductsService', [
      'getAllProducts',
      'getAvailableStock',
    ]);
    products.getAllProducts.and.resolveTo([]);
    products.getAvailableStock.and.resolveTo([]);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: PLATFORM_ID, useValue: platform },
        { provide: ProductsService, useValue: products },
      ],
    });
    cart = TestBed.inject(CartService);
    service = TestBed.inject(CartRevalidationService);
  }

  beforeEach(() => {
    localStorage.removeItem(CART_STORAGE_KEY);
    setUp();
  });
  afterEach(() => localStorage.removeItem(CART_STORAGE_KEY));

  it('should read nothing for an empty cart', async () => {
    expect(await service.revalidate()).toEqual({ status: 'checked', changes: [] });
    expect(products.getAllProducts).not.toHaveBeenCalled();
    expect(products.getAvailableStock).not.toHaveBeenCalled();
  });

  it('should read nothing on the server', async () => {
    setUp('server');

    expect(await service.revalidate()).toEqual({ status: 'checked', changes: [] });
    expect(products.getAllProducts).not.toHaveBeenCalled();
  });

  it('should keep a tote bag, which is not in the database, with its current price', async () => {
    const bag = toteCartProduct(TOTE_BAGS[0]);
    cart.addItem({ ...bag, price: 1 });

    const result = await service.revalidate();

    expect(cart.items().map((i) => i.product)).toEqual([bag]);
    expect(result.changes.map((c) => c.kind)).toEqual(['price']);
  });

  it('should read the saved cart first', async () => {
    cart.addItem(product('a'));
    const saved = localStorage.getItem(CART_STORAGE_KEY)!;
    setUp();
    localStorage.setItem(CART_STORAGE_KEY, saved);
    products.getAllProducts.and.resolveTo([product('a')]);

    await service.revalidate();

    expect(cart.itemCount()).toBe(1);
    expect(products.getAllProducts).toHaveBeenCalled();
  });

  it('should only read what its lines need', async () => {
    cart.addItem(product('a'));
    products.getAllProducts.and.resolveTo([product('a')]);

    await service.revalidate();

    expect(products.getAvailableStock).not.toHaveBeenCalled();
  });

  it('should leave an unchanged cart without notices', async () => {
    cart.addItem(product('a'));
    cart.addStockItem(product('b'), 2);
    products.getAllProducts.and.resolveTo([product('a')]);
    products.getAvailableStock.and.resolveTo(units(product('b'), 2));
    const before = cart.items();

    expect(await service.revalidate()).toEqual({ status: 'checked', changes: [] });
    expect(cart.items()).toEqual(before);
  });

  it('should take the new price and name, and say the price changed', async () => {
    cart.addItem(product('a', 20));
    products.getAllProducts.and.resolveTo([product('a', 22.5, 'Renamed')]);

    const result = await service.revalidate();

    expect(result.changes).toEqual([
      { kind: 'price', productId: 'a', name: 'Renamed', from: 20, to: 22.5 },
    ]);
    expect(cart.items()[0].product.name).toBe('Renamed');
    expect(cart.total()).toBe(22.5);
    expect(localStorage.getItem(CART_STORAGE_KEY)).toContain('22.5');
  });

  it('should cut a stock line down to the units left', async () => {
    cart.addStockItem(product('b'), 3);
    cart.updateQuantity('b', 3);
    products.getAvailableStock.and.resolveTo(units(product('b'), 1));

    const result = await service.revalidate();

    expect(result.changes).toEqual([
      { kind: 'quantity', productId: 'b', name: 'Piece b', from: 3, to: 1 },
    ]);
    expect(cart.items()[0]).toEqual(jasmine.objectContaining({ quantity: 1, max: 1 }));
  });

  it('should raise the limit of a stock line without a notice', async () => {
    cart.addStockItem(product('b'), 1);
    products.getAvailableStock.and.resolveTo(units(product('b'), 4));

    expect((await service.revalidate()).changes).toEqual([]);
    expect(cart.items()[0].max).toBe(4);
  });

  it('should hold a made to order line to ten units', async () => {
    cart.addItem(product('a'));
    cart.replaceItems([{ ...cart.items()[0], quantity: 14, max: 20 }]);
    products.getAllProducts.and.resolveTo([product('a')]);

    const result = await service.revalidate();

    expect(result.changes).toEqual([
      { kind: 'quantity', productId: 'a', name: 'Piece a', from: 14, to: 10 },
    ]);
  });

  it('should remove a piece that left the catalogue and a sold out one', async () => {
    cart.addItem(product('a'));
    cart.addStockItem(product('b'), 1);

    const result = await service.revalidate();

    expect(result.changes).toEqual([
      { kind: 'removed', productId: 'a', name: 'Piece a' },
      { kind: 'removed', productId: 'b', name: 'Piece b' },
    ]);
    expect(cart.items()).toEqual([]);
  });

  it('should turn a sold out piece still in the catalogue into a made to order line', async () => {
    cart.addStockItem(product('b'), 2);
    cart.updateQuantity('b', 2);
    products.getAllProducts.and.resolveTo([product('b', 25)]);

    const result = await service.revalidate();

    expect(result.changes).toEqual([
      { kind: 'madeToOrder', productId: 'b', name: 'Piece b' },
      { kind: 'price', productId: 'b', name: 'Piece b', from: 20, to: 25 },
    ]);
    expect(cart.items()[0]).toEqual(
      jasmine.objectContaining({ source: 'catalogue', max: 10, quantity: 2 }),
    );
  });

  it('should hold a converted line to ten units', async () => {
    cart.addStockItem(product('b'), 12);
    cart.updateQuantity('b', 12);
    products.getAllProducts.and.resolveTo([product('b')]);

    const result = await service.revalidate();

    expect(result.changes.map((change) => change.kind)).toEqual(['madeToOrder', 'quantity']);
    expect(cart.items()[0].quantity).toBe(10);
  });

  it('should write nothing when the cart was emptied while reading', async () => {
    cart.addItem(product('a'));
    let answer!: (value: Product[]) => void;
    products.getAllProducts.and.returnValue(new Promise((resolve) => (answer = resolve)));

    const pending = service.revalidate();
    cart.clear();
    const emptied = cart.items();
    answer([product('a')]);

    expect(await pending).toEqual({ status: 'checked', changes: [] });
    expect(cart.items()).toBe(emptied);
  });

  for (const failing of ['getAllProducts', 'getAvailableStock'] as const) {
    it(`should keep the saved lines when ${failing} fails`, async () => {
      cart.addItem(product('a'));
      cart.addStockItem(product('b'), 1);
      const before = cart.items();
      products[failing].and.rejectWith(new Error('offline'));

      expect(await service.revalidate()).toEqual({ status: 'unavailable', changes: [] });
      expect(cart.items()).toBe(before);
    });
  }

  it('should respect what changed in the cart while reading', async () => {
    cart.addItem(product('a'));
    cart.addItem(product('c'));
    let answer!: (value: Product[]) => void;
    products.getAllProducts.and.returnValue(new Promise((resolve) => (answer = resolve)));

    const pending = service.revalidate();
    cart.removeItem('c');
    cart.updateQuantity('a', 2);
    cart.addStockItem(product('b'), 1);
    answer([product('a')]);
    const result = await pending;

    expect(result.changes).toEqual([]);
    expect(cart.items().map((i) => [i.product.id, i.quantity])).toEqual([
      ['a', 2],
      ['b', 1],
    ]);
  });
});
