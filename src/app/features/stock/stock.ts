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

import { ProductsService } from '../../core/services/products/products.service';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { StockItem } from '../../shared/models/products/products.model';
import { STOCK_CTA_CLASSES } from './consts/stock-cta.const';

/** Estados **excluyentes** de la estanteria. */
export type StockState = 'loading' | 'ready' | 'error';

/**
 * Pagina `/stock`: piezas ya hechas y disponibles. Si la carga falla el estado es `error`,
 * nunca una estanteria vacia. No afirma plazos ni entrega inmediata (D12). La banda final
 * lleva a `/personaliza` y se pinta en los cuatro estados.
 */
@Component({
  selector: 'app-stock',
  imports: [NgOptimizedImage, ProductCard, RouterLink, TranslocoPipe],
  templateUrl: './stock.html',
  styleUrl: './stock.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Stock implements OnInit {
  private readonly productsService = inject(ProductsService);

  /** Tarjetas con imagen prioritaria: la primera fila de escritorio. */
  readonly priorityCount = 4;

  protected readonly ctaClasses = STOCK_CTA_CLASSES;

  readonly items = signal<readonly StockItem[]>([]);
  readonly state = signal<StockState>('loading');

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
}
