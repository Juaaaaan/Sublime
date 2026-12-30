import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { ButtonLinkDirective } from '../../shared/components/ui/button/button-link';

/** Cualquier direccion que no existe. El build la escribe como `404.html` (scripts/write-404.mjs). */
@Component({
  selector: 'app-not-found',
  imports: [TranslocoPipe, RouterLink, ButtonLinkDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="mx-auto flex max-w-content flex-col items-center gap-md px-sm py-xl text-center">
      <h1 class="text-h2 tracking-h2 text-deep-moss md:text-h1 md:tracking-h1">
        {{ 'notFound.title' | transloco }}
      </h1>
      <p class="max-w-2xl text-body-lg text-on-surface-variant">
        {{ 'notFound.text' | transloco }}
      </p>
      <a appButton routerLink="/">{{ 'notFound.cta' | transloco }}</a>
    </div>
  `,
})
export class NotFound {}
