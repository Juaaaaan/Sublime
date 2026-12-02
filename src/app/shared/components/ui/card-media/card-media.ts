import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { CardMediaAspect } from '../../../consts/components/card-media/card-media.const';

/**
 * Caja de la foto de una tarjeta de producto: proporcion, `NgOptimizedImage`, respaldo cuando
 * no hay foto o falla, y ranura (`<ng-content>`) para insignias y botones superpuestos.
 *
 * El host es la propia caja (`relative overflow-hidden` + proporcion); el marco, el radio, el
 * fondo y el margen los pone la tarjeta con clases estaticas sobre `<app-card-media>`.
 * No lleva texto propio: `alt` y `fallback` llegan ya traducidos.
 */
@Component({
  selector: 'app-card-media',
  imports: [NgOptimizedImage],
  templateUrl: './card-media.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClasses()' },
})
export class CardMedia {
  /** URL de la foto; vacia o `null` muestra el respaldo. */
  readonly src = input<string | null | undefined>('');
  readonly alt = input('');
  /** Texto del respaldo, ya traducido. */
  readonly fallback = input('');
  readonly aspect = input<CardMediaAspect>('4/5');
  readonly sizes = input<string | undefined>(undefined);
  /** Foto LCP. Es estatico por diseno: ver NG02953 en la plantilla. */
  readonly priority = input(false);
  /** Con ambos, la foto usa dimensiones fijas en lugar de `fill`. */
  readonly width = input<number | undefined>(undefined);
  readonly height = input<number | undefined>(undefined);
  /** Clases de la `<img>` (zoom, `object-cover`...). */
  readonly imageClass = input('object-cover');
  /** Clases del respaldo, que ocupa toda la caja y centra su texto. */
  readonly fallbackClass = input(
    'text-label-sm font-semibold uppercase tracking-label text-on-surface-variant',
  );

  /**
   * La URL que ya ha fallado, no un booleano: con otra `src` la foto se reintenta sin
   * necesitar un `effect` que reinicie nada.
   */
  private readonly failedUrl = signal<string | null>(null);

  protected readonly url = computed(() => this.src() ?? '');
  protected readonly hasImage = computed(
    () => this.url().length > 0 && this.url() !== this.failedUrl(),
  );
  protected readonly fixedSize = computed(
    () => this.width() !== undefined && this.height() !== undefined,
  );

  protected readonly hostClasses = computed(
    () =>
      `relative block overflow-hidden ${this.aspect() === 'square' ? 'aspect-square' : 'aspect-4/5'}`,
  );

  protected onImageError(): void {
    this.failedUrl.set(this.url());
  }
}
