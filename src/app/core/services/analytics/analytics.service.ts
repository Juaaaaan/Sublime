import { isPlatformBrowser } from '@angular/common';
import { afterNextRender, inject, Injectable, InjectionToken, PLATFORM_ID } from '@angular/core';

/** Carga del modulo de analitica; los tests la sustituyen para no pedir el script real. */
export type AnalyticsLoader = () => Promise<{ inject: () => void }>;

export const ANALYTICS_LOADER = new InjectionToken<AnalyticsLoader>('ANALYTICS_LOADER', {
  providedIn: 'root',
  factory: () => () => import('@vercel/analytics'),
});

/**
 * Vercel Analytics se carga despues de hidratar y solo en el navegador: asi sale del paquete
 * inicial y su script no se pide antes de que la aplicacion arranque. `afterNextRender` no se
 * ejecuta en el servidor.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly loader = inject(ANALYTICS_LOADER);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Programa la carga tras el siguiente render. Se llama desde un contexto de inyeccion. */
  start(): void {
    if (!this.isBrowser) return;
    afterNextRender(() => {
      this.loader()
        .then((analytics) => analytics.inject())
        .catch(() => undefined);
    });
  }
}
