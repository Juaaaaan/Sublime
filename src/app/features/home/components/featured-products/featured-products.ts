import { CurrencyPipe, NgOptimizedImage } from '@angular/common';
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

import { Chip } from '../../../../shared/components/ui/chip/chip';
import { ProductsService } from '../../../../core/services/products/products.service';
import { Product } from '../../../../shared/models/products/products.model';
import { MAGIC_NUMBERS } from '../../../../shared/consts/numbers/numbers.const';

/**
 * Los tres estados de la seccion, **excluyentes entre si**.
 *
 * Que `vacio` y `error` sean dos estados y no uno es la decision D-5: hasta ahora un fallo
 * de carga se veia igual que «no hay piezas», porque el servicio devolvia `[]` ante error y
 * el componente no tenia forma de distinguirlos.
 */
export type FeaturedProductsState = 'loading' | 'ready' | 'error';

/**
 * «Latest Release»: **seccion 4 del frame WEB** `09d998926bb6412db558fd5451572a06` (tabla
 * «4. Latest Release» de `openspec/changes/home-redesign/design.md`).
 *
 * Tres tarjetas con imagen cuadrada, distintivo, nombre, precio y descripcion en italica.
 * **Se recupera** (decision D-9, corregida): se habia retirado por medirse sobre la pantalla
 * «Nueva Propuesta», que no tiene rejilla de destacados; la portada WEB si la tiene.
 *
 * Lo que la retirada tapaba y aqui si se arregla:
 *
 * - era **el unico componente de la portada sin `OnPush`**;
 * - **confundia error con vacio** (D-5). `ProductsService.getFeaturedProducts()` pasa a
 *   lanzar en lugar de devolver `[]`, de modo que el componente puede separar «la consulta
 *   fallo» de «la consulta no devolvio nada», que son dos mensajes distintos para quien lee.
 *
 * **El precio sale del catalogo, nunca del marcado**: los 48,00 €, 42,00 € y 54,00 € del
 * frame son relleno, igual que los nombres de pieza. El distintivo tambien es dato —el
 * nombre de la coleccion— y no aparece si el producto no pertenece a ninguna.
 */
@Component({
  selector: 'app-featured-products',
  imports: [Chip, CurrencyPipe, NgOptimizedImage, RouterLink, TranslocoPipe],
  templateUrl: './featured-products.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeaturedProducts implements OnInit {
  private readonly productsService = inject(ProductsService);

  readonly products = signal<readonly Product[]>([]);
  readonly state = signal<FeaturedProductsState>('loading');

  /**
   * Los identificadores de los productos cuya foto no ha podido cargarse.
   *
   * La portada ensena fotos de catalogo y hoy las URL firmadas estan rotas (D-4: la causa
   * es el modelo de almacenamiento y pertenece al change 4). Sin esto, un 403 deja un hueco
   * sin explicacion; con esto, la tarjeta dice que no hay imagen.
   */
  private readonly brokenImages = signal<ReadonlySet<string>>(new Set<string>());

  /**
   * `true` una vez pintada la seccion en el navegador. La region viva del estado de carga
   * **existe vacia desde el principio** y solo se rellena despues: un lector de pantalla
   * anuncia los cambios de texto de una region que ya estaba en el arbol, no el texto que
   * llega junto con la propia region. Tampoco se rellena en el servidor.
   */
  private readonly rendered = signal(false);

  /** `true` mientras hay que anunciar la espera; `false` deja la region vacia. */
  readonly announcingLoad = computed(() => this.rendered() && this.state() === 'loading');

  constructor() {
    afterNextRender(() => this.rendered.set(true));
  }

  /** `[]` con la consulta en vuelo tambien, para que la plantilla no decida nada. */
  readonly isEmpty = computed(() => this.state() === 'ready' && this.products().length === 0);

  async ngOnInit(): Promise<void> {
    try {
      this.products.set(await this.productsService.getFeaturedProducts(MAGIC_NUMBERS.THREE));
      this.state.set('ready');
    } catch {
      // El mensaje del fallo no se ensena: no le dice nada a quien compra y puede filtrar
      // detalles de la consulta. El estado si cambia, que es lo que D-5 pide.
      this.state.set('error');
    }
  }

  /** La foto principal del producto, ya normalizada por el servicio. */
  imageUrl(product: Product): string {
    return this.productsService.getPrimaryImage(product);
  }

  /** `false` cuando el producto no tiene foto o cuando la que tiene no ha cargado. */
  hasImage(product: Product): boolean {
    return this.imageUrl(product).length > 0 && !this.brokenImages().has(product.id);
  }

  onImageError(product: Product): void {
    this.brokenImages.update((broken) => new Set(broken).add(product.id));
  }
}
