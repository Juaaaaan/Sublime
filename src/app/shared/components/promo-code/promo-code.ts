import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { ButtonComponent } from '../ui/button/button';

/**
 * Codigo de una promocion con su boton de copiar. El codigo es texto seleccionable, asi que
 * sigue a mano si el navegador no deja copiar; en ese caso no se anuncia nada.
 */
@Component({
  selector: 'app-promo-code',
  imports: [ButtonComponent, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-wrap items-center justify-center gap-xs' },
  template: `
    <span
      class="select-all rounded-field border border-dashed border-outline bg-surface-container-lowest px-sm py-xs text-body-sm font-extrabold uppercase tracking-label text-deep-moss"
      data-testid="code"
      >{{ code() }}</span
    >
    <app-button variant="secondary" size="sm" class="[&>button]:min-h-11" (clicked)="copy()">
      {{ (copied() ? 'birthday.code.copied' : 'birthday.code.copy') | transloco }}
      <span class="sr-only">{{ code() }}</span>
    </app-button>
    <span class="sr-only" role="status">
      @if (copied()) {
        {{ 'birthday.code.announce' | transloco: { code: code() } }}
      }
    </span>
  `,
})
export class PromoCode {
  private readonly document = inject(DOCUMENT);

  readonly code = input.required<string>();

  protected readonly copied = signal(false);

  protected async copy(): Promise<void> {
    try {
      // Sin permiso, o sin `clipboard` (contexto no seguro), se queda como estaba.
      await this.document.defaultView!.navigator.clipboard.writeText(this.code());
      this.copied.set(true);
    } catch {
      this.copied.set(false);
    }
  }
}
