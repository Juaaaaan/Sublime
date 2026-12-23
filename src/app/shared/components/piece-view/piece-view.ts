import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { Product } from '../../models/products/products.model';
import { ProductViewer } from '../product-viewer/product-viewer';

/**
 * Capa sobre la foto de una tarjeta que abre el visor. El visor va en `@defer`: su codigo no
 * se descarga hasta que alguien lo pide. Sin fotos no pinta nada.
 */
@Component({
  selector: 'app-piece-view',
  imports: [ProductViewer, TranslocoPipe],
  template: `
    @if (product().images.length) {
      <button
        type="button"
        data-testid="piece-view"
        class="absolute inset-0 flex cursor-zoom-in items-end justify-end p-sm focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary"
        [attr.aria-label]="'viewer.open' | transloco: { name: product().name }"
        aria-haspopup="dialog"
        (click)="open.set(true)"
      >
        <span
          class="inline-flex size-11 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface"
        >
          <svg
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5M11 8v6M8 11h6" />
          </svg>
        </span>
      </button>
    }
    @if (open()) {
      @defer (on immediate) {
        <app-product-viewer [product]="product()" (closed)="open.set(false)" />
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PieceView {
  readonly product = input.required<Product>();

  protected readonly open = signal(false);
}
