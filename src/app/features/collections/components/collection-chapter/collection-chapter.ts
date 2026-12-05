import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { ProductsService } from '../../../../core/services/products/products.service';
import { ProductCard } from '../../../../shared/components/product-card/product-card';
import { ButtonComponent } from '../../../../shared/components/ui/button/button';
import { CardMedia } from '../../../../shared/components/ui/card-media/card-media';
import { CollectionWithProducts, Product } from '../../../../shared/models/products/products.model';
import { toRoman } from '../../utils/roman';

/** Textos propios de cada coleccion, por `slug`. */
type CollectionTexts = Record<string, { description?: string } | undefined>;

/**
 * Un capitulo de `/colecciones`: foto de la primera pieza con imagen, numero, nombre del catalogo,
 * descripcion y el boton que despliega sus piezas. La foto va primero en el DOM (y en movil); en
 * `md` los capitulos pares la mueven a la derecha. Las piezas avisan hacia arriba: la cesta la
 * toca la pagina.
 */
@Component({
  selector: 'app-collection-chapter',
  imports: [ButtonComponent, CardMedia, ProductCard, TranslocoPipe],
  templateUrl: './collection-chapter.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class CollectionChapter {
  private readonly productsService = inject(ProductsService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly texts = toSignal(
    inject(TranslocoService).selectTranslateObject<CollectionTexts>('collections.items'),
    { initialValue: {} as CollectionTexts },
  );

  readonly collection = input.required<CollectionWithProducts>();
  /** Posicion en la pagina, desde 0. */
  readonly index = input.required<number>();

  readonly addToCart = output<Product>();

  readonly expanded = signal(false);

  readonly numeral = computed(() => toRoman(this.index() + 1));
  /** Capitulos II, IV...: foto a la derecha en `md` y boton de contorno. */
  readonly mirrored = computed(() => this.index() % 2 === 1);
  readonly panelId = computed(() => `collection-pieces-${this.collection().id}`);

  /** La traduccion del `slug`; sin ella, la descripcion del catalogo. */
  readonly description = computed(
    () => this.texts()[this.collection().slug]?.description ?? this.collection().description,
  );

  /** Primera pieza con foto. Solo en el navegador: el servidor pinta el respaldo. */
  readonly cover = computed(() => {
    if (!this.isBrowser) {
      return null;
    }
    for (const piece of this.collection().products) {
      const src = this.productsService.getPrimaryImage(piece);
      if (src) {
        return { src, name: piece.name };
      }
    }
    return null;
  });

  toggle(): void {
    this.expanded.update((open) => !open);
  }
}
