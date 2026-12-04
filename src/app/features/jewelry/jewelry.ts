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
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { CartService } from '../../core/services/cart/cart.service';
import { ProductsService } from '../../core/services/products/products.service';
import { CartNotice } from '../../shared/components/cart-notice/cart-notice';
import { ButtonLinkDirective } from '../../shared/components/ui/button/button-link';
import { Chip } from '../../shared/components/ui/chip/chip';
import { Category, Product } from '../../shared/models/products/products.model';
import { AddFeedback, addFeedback, currentFeedback } from '../../shared/utils/cart/add-feedback';
import { JewelryCard } from './components/jewelry-card/jewelry-card';
import { JEWELRY_CATEGORY_SLUGS } from './consts/jewelry-categories.const';

/** Estados **excluyentes** de la estanteria (design D-7). */
export type JewelryState = 'loading' | 'ready' | 'error';

/**
 * Pagina `/joyeria`: piezas activas filtrables por categoria, a la cesta o pedidas por WhatsApp.
 *
 * Carga piezas y categorias **una vez y en paralelo** (D-2); si falla cualquiera de las dos el
 * estado es `error`, nunca una estanteria vacia. El filtro es un `computed` sobre los datos ya
 * cargados, sin recargar. Una pieza de una categoria fuera de la lista blanca (D-3) sigue
 * apareciendo en «Todos».
 */
@Component({
  selector: 'app-jewelry',
  imports: [
    ButtonLinkDirective,
    CartNotice,
    Chip,
    JewelryCard,
    NgOptimizedImage,
    RouterLink,
    TranslocoPipe,
  ],
  templateUrl: './jewelry.html',
  styleUrl: './jewelry.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Jewelry implements OnInit {
  private readonly productsService = inject(ProductsService);
  private readonly cart = inject(CartService);
  private readonly transloco = inject(TranslocoService);

  /** Etiquetas de los filtros y avisos: siguen al idioma y a la llegada tardia de su JSON. */
  private readonly categoryLabels = toSignal(
    this.transloco.selectTranslateObject<Record<string, string>>('jewelry.categories'),
    { initialValue: {} as Record<string, string> },
  );
  private readonly stateTexts = toSignal(
    this.transloco.selectTranslateObject<{ emptyCategory: string }>('jewelry.states'),
    { initialValue: null },
  );

  /**
   * Tarjetas con imagen prioritaria: la primera fila de escritorio. Solo la primera no basta: si
   * su foto falta o falla, el LCP es la siguiente y Angular avisa (NG02955).
   */
  readonly priorityCount = 4;

  readonly pieces = signal<readonly Product[]>([]);
  readonly categories = signal<readonly Category[]>([]);
  readonly state = signal<JewelryState>('loading');

  /** Resultado de la ultima pulsacion de «Anadir a la cesta». */
  readonly feedback = signal<AddFeedback | null>(null);
  readonly notice = computed(() => currentFeedback(this.feedback(), this.cart.items()));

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

  /** Solo true tras pulsar un filtro: al entrar no se anuncia nada. */
  private readonly filtered = signal(false);

  /** Resultado de filtrar para la region viva: cuantas piezas hay, o que la categoria esta vacia. */
  readonly announcement = computed(() => {
    const texts = this.stateTexts();
    if (!this.filtered() || this.state() !== 'ready' || !texts) {
      return '';
    }
    const total = this.visiblePieces().length;
    if (total === 0) {
      return this.pieces().length > 0 ? texts.emptyCategory : '';
    }
    // `texts` ya emitio: el JSON del idioma esta cargado, asi que `translate` no devuelve claves.
    return total === 1
      ? this.transloco.translate('jewelry.states.count.one')
      : this.transloco.translate('jewelry.states.count.many', { count: total });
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

  add(piece: Product): void {
    const added = this.cart.addItem(piece);
    this.feedback.set(addFeedback(piece, added, this.cart.items()));
  }

  select(slug: string | null): void {
    this.filtered.set(true);
    this.selected.set(slug);
  }

  /** Nombre traducido de un filtro de la lista blanca; el de la base si faltara la clave. */
  filterLabel(category: Category): string {
    return this.categoryLabels()[category.slug] ?? category.name;
  }
}
