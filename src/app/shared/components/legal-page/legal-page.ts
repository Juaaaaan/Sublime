import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

/**
 * Marco comun de las paginas legales: h1, entradilla, fecha de ultima actualizacion y las
 * secciones proyectadas. Cada seccion copia las clases de las de `/envios-y-devoluciones`
 * (`rounded-lg bg-surface-container-low p-md`, h2 con `text-h3 text-deep-moss`).
 */
@Component({
  selector: 'app-legal-page',
  imports: [TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="mx-auto max-w-content px-sm pb-24 pt-lg md:px-10">
      <div class="mx-auto max-w-3xl space-y-md">
        <header class="mb-lg text-center">
          <h1 class="mb-5 text-h2 font-extrabold text-deep-moss md:text-h1">{{ title() }}</h1>
          @if (intro(); as text) {
            <p class="text-body-md text-on-surface-variant md:text-body-lg">{{ text }}</p>
          }
          <p class="mt-sm text-body-sm text-on-surface-variant">
            {{ 'legal.common.updated' | transloco: { date: formattedDate() } }}
          </p>
        </header>
        <ng-content />
      </div>
    </div>
  `,
})
export class LegalPage {
  readonly title = input.required<string>();
  readonly intro = input<string>();
  /** Fecha ISO `yyyy-mm-dd`. */
  readonly updated = input.required<string>();

  private readonly transloco = inject(TranslocoService);
  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  protected readonly formattedDate = computed(() => {
    const date = new Date(`${this.updated()}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) {
      return this.updated();
    }
    return new Intl.DateTimeFormat(this.lang(), { dateStyle: 'long', timeZone: 'UTC' }).format(
      date,
    );
  });
}
