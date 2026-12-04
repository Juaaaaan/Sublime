import { NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { CartService } from '../../core/services/cart/cart.service';
import { ProductsService } from '../../core/services/products/products.service';
import { CartNotice } from '../../shared/components/cart-notice/cart-notice';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { ButtonLinkDirective } from '../../shared/components/ui/button/button-link';
import { StockItem } from '../../shared/models/products/products.model';
import { AddFeedback, addFeedback, currentFeedback } from '../../shared/utils/cart/add-feedback';

/** Estados **excluyentes** de la estanteria. */
export type StockState = 'loading' | 'ready' | 'error';

/**
 * Pagina `/stock`: piezas ya hechas y disponibles. Si la carga falla el estado es `error`,
 * nunca una estanteria vacia. No afirma plazos ni entrega inmediata (D12). La banda final
 * lleva a `/personaliza` y se pinta en los cuatro estados. Cada tarjeta anade a la cesta, sin
 * pasar de las unidades disponibles de su pieza (D-4 de `cart-whatsapp-checkout`).
 */
@Component({
  selector: 'app-stock',
  imports: [
    ButtonLinkDirective,
    CartNotice,
    NgOptimizedImage,
    ProductCard,
    RouterLink,
    TranslocoPipe,
  ],
  templateUrl: './stock.html',
  styleUrl: './stock.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Stock implements OnInit {
  private readonly productsService = inject(ProductsService);
  private readonly cart = inject(CartService);

  /** Tarjetas con imagen prioritaria: la primera fila de escritorio. */
  readonly priorityCount = 4;

  readonly items = signal<readonly StockItem[]>([]);
  readonly state = signal<StockState>('loading');

  /** Resultado de la ultima pulsacion de «Anadir a la cesta». */
  readonly feedback = signal<AddFeedback | null>(null);
  readonly notice = computed(() => currentFeedback(this.feedback(), this.cart.items()));

  /** Se rellena la region viva solo tras pintar: no se anuncia nada al entrar. */
  private readonly rendered = signal(false);
  readonly announcingLoad = computed(() => this.rendered() && this.state() === 'loading');

  readonly isEmpty = computed(() => this.state() === 'ready' && this.items().length === 0);

  constructor() {
    afterNextRender(() => this.rendered.set(true));
  }

  async ngOnInit(): Promise<void> {
    try {
      this.items.set(await this.productsService.getAvailableStock());
      this.state.set('ready');
    } catch {
      this.items.set([]);
      this.state.set('error');
    }
  }

  /** Cada fila de stock es una unidad: las disponibles son las filas que repiten la pieza. */
  add({ product }: StockItem): void {
    const units = this.items().filter((item) => item.product.id === product.id).length;
    const added = this.cart.addStockItem(product, units);
    this.feedback.set(addFeedback(product, added, this.cart.items()));
  }
}
