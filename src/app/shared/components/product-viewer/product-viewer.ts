import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { ProductsService } from '../../../core/services/products/products.service';
import { Product } from '../../models/products/products.model';
import { ModalDialog } from '../cart-drawer/modal-dialog';

/** Giro maximo de la foto al seguir el puntero, en grados. */
const MAX_TILT_DEG = 8;
/** Paso del encuadre con las flechas, en porcentaje. */
const PAN_STEP = 10;

const CENTER = { x: 50, y: 50 } as const;
const clamp = (value: number): number => Math.min(100, Math.max(0, value));

/**
 * Visor de una pieza a pantalla completa: galeria, zoom y una inclinacion leve que sigue al raton.
 *
 * Es un `<dialog>` modal nativo, que aporta el foco atrapado, Esc y la devolucion del foco al
 * boton que lo abrio; por eso siempre se cierra con `close()` y no destruyendolo sin mas.
 * La foto es un boton: pulsarla amplia, y ampliada se encuadra con el puntero o las flechas.
 */
@Component({
  selector: 'app-product-viewer',
  imports: [ModalDialog, NgOptimizedImage, TranslocoPipe],
  templateUrl: './product-viewer.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductViewer {
  private readonly productsService = inject(ProductsService);
  private readonly document = inject(DOCUMENT);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly product = input.required<Product>();
  readonly closed = output<void>();

  protected readonly index = signal(0);
  protected readonly zoomed = signal(false);
  private readonly origin = signal<{ x: number; y: number }>(CENTER);
  private readonly tilt = signal({ x: 0, y: 0 });

  protected readonly images = computed(() =>
    this.product().images.map((image) => this.productsService.publicImageUrl(image.url)),
  );
  protected readonly current = computed(() => this.images()[this.index()] ?? '');

  protected readonly originStyle = computed(() => `${this.origin().x}% ${this.origin().y}%`);
  protected readonly transform = computed(() => {
    if (this.zoomed()) {
      return 'scale(2.5)';
    }
    const { x, y } = this.tilt();
    return `perspective(900px) rotateX(${x}deg) rotateY(${y}deg)`;
  });

  constructor() {
    const body = this.document.body;
    const overflow = body.style.overflow;
    body.style.overflow = 'hidden';
    inject(DestroyRef).onDestroy(() => (body.style.overflow = overflow));
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  /** Una pulsacion fuera del contenido cae sobre el propio `<dialog>`. */
  protected onBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }

  protected show(index: number): void {
    const total = this.images().length;
    this.index.set((index + total) % total);
    this.reset();
  }

  protected toggleZoom(event: MouseEvent): void {
    const zoomed = !this.zoomed();
    this.reset();
    this.zoomed.set(zoomed);
    // Con teclado no hay coordenadas (`detail` es 0): se amplia el centro.
    if (zoomed && event.detail > 0) {
      this.origin.set(this.pointerPosition(event));
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    const position = this.pointerPosition(event);
    if (this.zoomed()) {
      this.origin.set(position);
    } else if (event.pointerType === 'mouse' && !this.reducedMotion()) {
      this.tilt.set({
        x: ((50 - position.y) / 50) * MAX_TILT_DEG,
        y: ((position.x - 50) / 50) * MAX_TILT_DEG,
      });
    }
  }

  protected onPointerLeave(): void {
    this.tilt.set({ x: 0, y: 0 });
  }

  protected onKeydown(event: KeyboardEvent): void {
    const dx = { ArrowLeft: -1, ArrowRight: 1 }[event.key] ?? 0;
    const dy = { ArrowUp: -1, ArrowDown: 1 }[event.key] ?? 0;
    if (this.zoomed() && (dx || dy)) {
      event.preventDefault();
      this.origin.update(({ x, y }) => ({
        x: clamp(x + dx * PAN_STEP),
        y: clamp(y + dy * PAN_STEP),
      }));
    } else if (dx && this.images().length > 1) {
      event.preventDefault();
      this.show(this.index() + dx);
    }
  }

  private reset(): void {
    this.zoomed.set(false);
    this.origin.set(CENTER);
    this.tilt.set({ x: 0, y: 0 });
  }

  private reducedMotion(): boolean {
    return this.document.defaultView!.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private pointerPosition(event: MouseEvent): { x: number; y: number } {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    return {
      x: clamp(((event.clientX - box.left) / box.width) * 100),
      y: clamp(((event.clientY - box.top) / box.height) * 100),
    };
  }
}
