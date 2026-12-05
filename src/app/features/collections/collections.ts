import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { CartService } from '../../core/services/cart/cart.service';
import { ProductsService } from '../../core/services/products/products.service';
import { CartNotice } from '../../shared/components/cart-notice/cart-notice';
import { CollectionWithProducts, Product } from '../../shared/models/products/products.model';
import { AddFeedback, addFeedback, currentFeedback } from '../../shared/utils/cart/add-feedback';
import { CollectionChapter } from './components/collection-chapter/collection-chapter';

/** Estados **excluyentes** de la lista de capitulos. */
export type CollectionsState = 'loading' | 'ready' | 'error';

/**
 * Pagina `/colecciones`: un capitulo por coleccion activa con piezas. El catalogo se lee solo en
 * el navegador, asi que el HTML del servidor lleva la cabecera y el esqueleto, nunca el mensaje de
 * vacio. Si la lectura falla el estado es `error`. Anadir una pieza es un encargo, como en
 * `/joyeria`.
 */
@Component({
  selector: 'app-collections',
  imports: [CartNotice, CollectionChapter, TranslocoPipe],
  templateUrl: './collections.html',
  styleUrl: './collections.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Collections implements OnInit {
  private readonly productsService = inject(ProductsService);
  private readonly cart = inject(CartService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly collections = signal<readonly CollectionWithProducts[]>([]);
  readonly state = signal<CollectionsState>('loading');

  /** Resultado de la ultima pulsacion de «Anadir a la cesta». */
  readonly feedback = signal<AddFeedback | null>(null);
  readonly notice = computed(() => currentFeedback(this.feedback(), this.cart.items()));

  /** Se rellena la region viva solo tras pintar: no se anuncia nada al entrar. */
  private readonly rendered = signal(false);
  readonly announcingLoad = computed(() => this.rendered() && this.state() === 'loading');

  readonly isEmpty = computed(() => this.state() === 'ready' && this.collections().length === 0);

  constructor() {
    afterNextRender(() => this.rendered.set(true));
  }

  async ngOnInit(): Promise<void> {
    if (!this.isBrowser) {
      return;
    }
    try {
      this.collections.set(await this.productsService.getCollectionsWithProducts());
      this.state.set('ready');
    } catch {
      this.collections.set([]);
      this.state.set('error');
    }
  }

  add(piece: Product): void {
    const added = this.cart.addItem(piece);
    this.feedback.set(addFeedback(piece, added, this.cart.items()));
  }
}
