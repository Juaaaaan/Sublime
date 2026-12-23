import { formatCurrency, getCurrencySymbol, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  PLATFORM_ID,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { ProductsService } from '../../../core/services/products/products.service';
import { LangDetectorService } from '../../../core/services/transloco/lang-detector.service';
import { Product } from '../../models/products/products.model';
import { Tilt } from '../tilt/tilt';
import { PieceView } from '../piece-view/piece-view';
import { Badge } from '../ui/badge/badge';
import { ButtonComponent } from '../ui/button/button';
import { CardMedia } from '../ui/card-media/card-media';

/**
 * Tarjeta de una pieza: foto 4:5, insignia de la base, nombre, coleccion y precio.
 * Presentacional: sin accion de compra, sin cursor de puntero y sin foco, salvo que quien la usa
 * pida `addable`; entonces pinta un boton y avisa, sin tocar la cesta. El marco es el mismo que
 * el de `JewelryCard`. La foto no se pinta en el servidor (respaldo) para no emitir un
 * `<img>` que no casaria al hidratar.
 */
@Component({
  selector: 'app-product-card',
  imports: [Badge, ButtonComponent, CardMedia, PieceView, Tilt, TranslocoPipe],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCard {
  private readonly productService = inject(ProductsService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly lang = inject(LangDetectorService).activeLang;

  readonly product = input.required<Product>();

  /** Foto LCP: se carga con prioridad (las primeras tarjetas de la rejilla). */
  readonly priority = input(false);

  /** Pinta «Anadir a la cesta». Lo que se proyecte dentro de la tarjeta va debajo. */
  readonly addable = input(false);
  readonly addToCart = output<void>();

  protected readonly isBrowser = isPlatformBrowser(this.platformId);

  protected readonly mediaSrc = computed(() =>
    this.isBrowser ? this.productService.getPrimaryImage(this.product()) : '',
  );

  /** «45,50 €» con el formato del idioma activo (la misma salida que el pipe `currency`). */
  protected readonly priceLabel = computed(() =>
    formatCurrency(
      this.product().price,
      this.lang(),
      getCurrencySymbol('EUR', 'narrow'),
      'EUR',
      '1.2-2',
    ),
  );
}
