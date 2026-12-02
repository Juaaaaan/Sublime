import { formatCurrency, getCurrencySymbol, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { environment } from '../../../../../environments/environment';
import { LangDetectorService } from '../../../../core/services/transloco/lang-detector.service';
import { ProductsService } from '../../../../core/services/products/products.service';
import { Badge } from '../../../../shared/components/ui/badge/badge';
import { Product } from '../../../../shared/models/products/products.model';
import { buildWhatsAppUrl } from '../../../../shared/utils/whatsapp/whatsapp-url';
import { JEWELRY_CTA_CLASSES } from '../../consts/jewelry-cta.const';
import { JEWELRY_CATEGORY_SLUGS } from '../../consts/jewelry-categories.const';
import { composePieceMessage } from '../../utils/piece-message';

/**
 * Tarjeta de una pieza de `/joyeria` (design D-4). Presentacional: no toca el carrito y no
 * afirma disponibilidad ni plazos (D-5); lo unico que ofrece es abrir WhatsApp con la pieza
 * ya escrita (D-6). La insignia es `product.badge`, texto de la base y sin traducir.
 */
@Component({
  selector: 'app-jewelry-card',
  imports: [Badge, NgOptimizedImage, TranslocoPipe],
  templateUrl: './jewelry-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JewelryCard {
  private readonly productsService = inject(ProductsService);
  private readonly transloco = inject(TranslocoService);
  private readonly lang = inject(LangDetectorService).activeLang;

  readonly piece = input.required<Product>();

  /** La primera tarjeta de la rejilla lleva la imagen LCP: se carga con prioridad. */
  readonly priority = input(false);

  /**
   * Textos de la categoria y del borrador. `selectTranslateObject` emite cuando el JSON del
   * idioma ya esta cargado y en cada cambio de idioma, asi que ni la categoria ni el `href`
   * se quedan con claves crudas si el idioma llega tarde.
   */
  private readonly categoryLabels = toSignal(
    this.transloco.selectTranslateObject<Record<string, string>>('jewelry.categories'),
    { initialValue: {} as Record<string, string> },
  );
  private readonly draft = toSignal(
    this.transloco.selectTranslateObject<Record<string, string>>('jewelry.draft'),
    { initialValue: {} as Record<string, string> },
  );

  protected readonly ctaClasses = JEWELRY_CTA_CLASSES;

  /** La URL cuya carga ha fallado: si la pieza cambia de foto, vuelve a intentarse. */
  private readonly brokenUrl = signal<string | null>(null);

  protected readonly imageUrl = computed(() => this.productsService.getPrimaryImage(this.piece()));
  protected readonly hasImage = computed(
    () => this.imageUrl().length > 0 && this.brokenUrl() !== this.imageUrl(),
  );

  /** Traduccion de la lista blanca; fuera de ella, el nombre que guarda la base (sin pedir claves). */
  protected readonly categoryLabel = computed(() => {
    const category = this.piece().category;
    if (!category) {
      return '';
    }
    const known = (JEWELRY_CATEGORY_SLUGS as readonly string[]).includes(category.slug);
    return (known ? this.categoryLabels()[category.slug] : undefined) ?? category.name;
  });

  /** «12,00 €» con el formato del idioma activo (la misma salida que el pipe `currency`). */
  protected readonly priceLabel = computed(() =>
    formatCurrency(
      this.piece().price,
      this.lang(),
      getCurrencySymbol('EUR', 'narrow'),
      'EUR',
      '1.2-2',
    ),
  );

  protected readonly orderUrl = computed(() => {
    const draft = this.draft();
    const t = (key: string) => draft[key] ?? '';
    const text = composePieceMessage(
      { greeting: t('greeting'), piece: t('piece'), category: t('category'), price: t('price') },
      {
        name: this.piece().name,
        categoryLabel: this.categoryLabel(),
        priceLabel: this.priceLabel(),
      },
    );
    return buildWhatsAppUrl(environment.contact.whatsappNumber, text);
  });

  protected onImageError(): void {
    this.brokenUrl.set(this.imageUrl());
  }
}
