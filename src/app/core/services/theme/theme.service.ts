import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DestroyRef, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

import { DARK_SCHEME_QUERY, Theme, THEME_STORAGE_KEY } from '../../../shared/consts/theme/theme.const';

/**
 * Tema claro u oscuro. Sin eleccion guardada sigue al sistema, tambien si cambia con la pagina
 * abierta. El primer pintado lo resuelve el script de `src/index.html`; el servicio parte de lo
 * que ese script dejo en `<html data-theme>`.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly current = signal<Theme>('light');

  readonly theme = this.current.asReadonly();

  constructor() {
    if (!this.isBrowser) {
      return;
    }

    const media = this.document.defaultView!.matchMedia(DARK_SCHEME_QUERY);
    this.apply(this.stored() ?? (media.matches ? 'dark' : 'light'));

    const follow = (event: MediaQueryListEvent): void => {
      if (!this.stored()) {
        this.apply(event.matches ? 'dark' : 'light');
      }
    };
    media.addEventListener('change', follow);
    inject(DestroyRef).onDestroy(() => media.removeEventListener('change', follow));
  }

  /** Cambia de tema por eleccion de la visitante y la recuerda. */
  toggle(): void {
    const next: Theme = this.current() === 'dark' ? 'light' : 'dark';
    this.apply(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Almacenamiento bloqueado: el tema vale para esta visita.
    }
  }

  private apply(theme: Theme): void {
    this.current.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
  }

  private stored(): Theme | null {
    try {
      const value = localStorage.getItem(THEME_STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }
}
