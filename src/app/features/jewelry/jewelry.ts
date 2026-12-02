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
import { Chip } from '../../shared/components/ui/chip/chip';
import { Category, Product } from '../../shared/models/products/products.model';
import { JewelryCard } from './components/jewelry-card/jewelry-card';
import { JEWELRY_CATEGORY_SLUGS } from './consts/jewelry-categories.const';

/** Estados **excluyentes** de la estanteria (design D-7). */
export type JewelryState = 'loading' | 'ready' | 'error';

/**
 * Pagina `/joyeria`: piezas activas filtrables por categoria y pedido por WhatsApp.
 *
 * Carga piezas y categorias **una vez y en paralelo** (D-2); si falla cualquiera de las dos el
 * estado es `error`, nunca una estanteria vacia. El filtro es un `computed` sobre los datos ya
 * cargados, sin recargar. Una pieza de una categoria fuera de la lista blanca (D-3) sigue
 * apareciendo en «Todos».
 */
@Component({
  selector: 'app-jewelry',
  imports: [Chip, JewelryCard, NgOptimizedImage, RouterLink, TranslocoPipe],
  templateUrl: './jewelry.html',
  styleUrl: './jewelry.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Jewelry implements OnInit {
  private readonly productsService = inject(ProductsService);

  readonly pieces = signal<readonly Product[]>([]);
  readonly categories = signal<readonly Category[]>([]);
  readonly state = signal<JewelryState>('loading');

  /** Slug de la categoria activa; `null` es «Todos». */
  readonly selected = signal<string | null>(null);

  /** Se rellena la region viva solo tras pintar: no se anuncia nada al entrar. */
  private readonly rendered = signal(false);
  readonly announcingLoad = computed(() => this.rendered() && this.state() === 'loading');

  /** Categorias de la lista blanca, en el orden de `sort_order` que devuelve el servicio. */
  readonly filters = computed(() =>
    this.categories().filter((category) =>
      (JEWELRY_CATEGORY_SLUGS as readonly string[]).includes(category.slug),
    ),
  );

  readonly visiblePieces = computed(() => {
    const slug = this.selected();
    return slug === null
      ? this.pieces()
      : this.pieces().filter((piece) => piece.category?.slug === slug);
  });

  readonly isEmpty = computed(() => this.state() === 'ready' && this.pieces().length === 0);
  readonly isCategoryEmpty = computed(
    () => this.state() === 'ready' && this.pieces().length > 0 && this.visiblePieces().length === 0,
  );

  constructor() {
    afterNextRender(() => this.rendered.set(true));
  }

  async ngOnInit(): Promise<void> {
    try {
      const [pieces, categories] = await Promise.all([
        this.productsService.getAllProducts(),
        this.productsService.getCategories(),
      ]);
      this.pieces.set(pieces);
      this.categories.set(categories);
      this.state.set('ready');
    } catch {
      this.state.set('error');
    }
  }

  select(slug: string | null): void {
    this.selected.set(slug);
  }
}
