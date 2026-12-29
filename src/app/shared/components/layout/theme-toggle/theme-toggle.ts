import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { ThemeService } from '../../../../core/services/theme/theme.service';

/**
 * Conmutador de tema de la cabecera. El icono lo elige el CSS por `<html data-theme>` y no la
 * senal: el prerender no sabe el tema, y asi el icono es correcto antes de hidratar.
 */
@Component({
  selector: 'app-theme-toggle',
  imports: [TranslocoPipe],
  template: `
    <button
      type="button"
      class="inline-flex min-h-11 min-w-11 items-center justify-center text-on-surface hover:text-primary transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      [attr.aria-label]="'theme.dark' | transloco"
      [attr.aria-pressed]="theme() === 'dark'"
      (click)="toggle()"
    >
      <svg
        class="h-6 w-6 dark:hidden"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      </svg>
      <svg
        class="hidden h-6 w-6 dark:block"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path
          d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"
        />
      </svg>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeToggle {
  private readonly themeService = inject(ThemeService);

  protected readonly theme = this.themeService.theme;

  protected toggle(): void {
    this.themeService.toggle();
  }
}
