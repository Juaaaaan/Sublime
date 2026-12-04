import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  computed,
  DestroyRef,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {
  CART_STORAGE_KEY,
  CATALOGUE_LINE_MAX,
  DEFAULT_SHIPPING_METHOD,
} from '../../../shared/consts/cart/cart.const';
import { roundToCents } from '../../../shared/consts/shipping/shipping.const';
import { CartItem, CartLineSource, StoredCart } from '../../../shared/models/cart/cart.model';
import { Product } from '../../../shared/models/products/products.model';
import { ShippingMethod } from '../../../shared/models/shipping/shipping.model';
import { parseStoredCart } from './cart-storage';

/**
 * La cesta. Se conserva en el navegador (D-2 de `cart-whatsapp-checkout`): se lee despues del
 * primer renderizado, para que el cliente hidrate el mismo HTML vacio que pinto el servidor, y
 * se escribe en cada cambio. En el servidor no se toca el almacenamiento.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly _items = signal<readonly CartItem[]>([]);
  private readonly _shipping = signal<ShippingMethod>(DEFAULT_SHIPPING_METHOD);
  private readonly _restored = signal(false);

  readonly items = this._items.asReadonly();
  readonly shipping = this._shipping.asReadonly();

  /** `false` hasta que se ha leido lo guardado: antes no se puede afirmar que este vacia. */
  readonly restored = this._restored.asReadonly();

  readonly itemCount = computed(() => this._items().reduce((sum, item) => sum + item.quantity, 0));

  readonly total = computed(() =>
    roundToCents(this._items().reduce((sum, item) => sum + item.product.price * item.quantity, 0)),
  );

  constructor() {
    afterNextRender(() => this.restore());
    this.followOtherTabs();
  }

  /**
   * Lee la cesta guardada, una sola vez. Cada cambio la llama antes, para no sobrescribir lo
   * guardado. No debe llamarse durante la hidratacion: cambiaria el HTML que se esta hidratando.
   */
  restore(): void {
    if (!this.isBrowser || this._restored()) return;

    const saved = this.read();
    if (saved) {
      this._items.set(saved.lines);
      this._shipping.set(saved.shipping);
    }
    this._restored.set(true);
  }

  /** Anade una unidad de una pieza por encargo. `false` si la linea ya estaba en su maximo. */
  addItem(product: Product): boolean {
    return this.add(product, 'catalogue', CATALOGUE_LINE_MAX);
  }

  /** Anade una unidad ya hecha. `false` si no quedan mas unidades disponibles. */
  addStockItem(product: Product, availableUnits: number): boolean {
    return this.add(product, 'stock', Math.trunc(availableUnits));
  }

  removeItem(productId: string): void {
    this.restore();
    this._items.update((items) => items.filter((i) => i.product.id !== productId));
    this.persist();
  }

  /** Fija la cantidad sin pasar del maximo de la linea; de cero para abajo la retira. */
  updateQuantity(productId: string, quantity: number): void {
    const units = Math.trunc(quantity);
    if (!Number.isFinite(units)) return;
    if (units <= 0) {
      this.removeItem(productId);
      return;
    }
    this.restore();
    this._items.update((items) =>
      items.map((i) =>
        i.product.id === productId ? { ...i, quantity: Math.min(units, i.max) } : i,
      ),
    );
    this.persist();
  }

  /** Sustituye las lineas, tras contrastarlas con el catalogo. */
  replaceItems(items: readonly CartItem[]): void {
    this.restore();
    this._items.set(items);
    this.persist();
  }

  /** Vacia las lineas; la modalidad de entrega elegida se mantiene. */
  clear(): void {
    this.replaceItems([]);
  }

  setShipping(method: ShippingMethod): void {
    this.restore();
    this._shipping.set(method);
    this.persist();
  }

  /**
   * Una pieza tiene una sola linea. Si alguna vez entro desde `/stock`, el limite sigue siendo el
   * de sus unidades aunque despues se anada desde otra pagina: es el mas estricto.
   */
  private add(product: Product, source: CartLineSource, limit: number): boolean {
    this.restore();
    const existing = this._items().find((i) => i.product.id === product.id);
    const keepsStockLimit = source === 'catalogue' && existing?.source === 'stock';
    const max = keepsStockLimit ? existing.max : limit;
    if (!(max >= 1)) return false;

    const before = existing?.quantity ?? 0;
    const line: CartItem = {
      product,
      quantity: Math.min(before + 1, max),
      max,
      source: keepsStockLimit ? 'stock' : source,
    };
    this._items.update((items) =>
      existing ? items.map((i) => (i === existing ? line : i)) : [...items, line],
    );
    this.persist();
    return line.quantity > before;
  }

  /**
   * Otra pestana guardo la cesta (el navegador solo avisa a las demas): se adopta lo guardado,
   * tambien si quedo vacia. No se vuelve a escribir.
   */
  private followOtherTabs(): void {
    const view = inject(DOCUMENT).defaultView;
    if (!this.isBrowser || !view) return;

    const adopt = ({ key }: StorageEvent) => {
      // `key === null`: se borro todo el almacenamiento.
      if (!this._restored() || (key !== CART_STORAGE_KEY && key !== null)) return;
      const saved = this.read();
      this._items.set(saved?.lines ?? []);
      if (saved) this._shipping.set(saved.shipping);
    };
    view.addEventListener('storage', adopt);
    inject(DestroyRef).onDestroy(() => view.removeEventListener('storage', adopt));
  }

  private read(): StoredCart | null {
    try {
      return parseStoredCart(localStorage.getItem(CART_STORAGE_KEY));
    } catch {
      // Almacenamiento bloqueado: la cesta empieza vacia y vive solo en memoria.
      return null;
    }
  }

  private persist(): void {
    if (!this.isBrowser) return;

    const data: StoredCart = { lines: [...this._items()], shipping: this._shipping() };
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Cuota llena o almacenamiento bloqueado: la cesta sigue en memoria esta sesion.
    }
  }
}
