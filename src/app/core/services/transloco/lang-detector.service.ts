import { inject, Injectable, PLATFORM_ID, REQUEST } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoService } from '@jsverse/transloco';
import {
  FALLBACK_LANG,
  isSupportedLang,
  LANG_STORAGE_KEY,
  SupportedLang,
} from '../../../shared/consts/translations/language.const';

// `develop` declaraba aqui un `SERVER_DEFAULT_LANG = 'es'` para el prerender, que no tiene
// peticion ni `accept-language`. No hace falta: `FALLBACK_LANG` ya es `es`, asi que una
// cabecera ausente cae en el mismo valor por el camino normal.

function extractLang(raw: string): SupportedLang {
  const code = raw.split('-')[0].toLowerCase();
  return isSupportedLang(code) ? code : FALLBACK_LANG;
}

/**
 * Resuelve y recuerda el idioma activo (decision D-5 del change `layout-navbar-footer`).
 *
 * Precedencia: **preferencia guardada -> navegador o cabecera `accept-language` -> `es`**.
 * La preferencia manda sobre el navegador a proposito: si alguien ha elegido un idioma
 * distinto al de su navegador, la eleccion explicita gana.
 *
 * Todo acceso a `localStorage` va tras `isPlatformBrowser` **y** dentro de `try/catch`:
 * en el servidor no existe, y en modo privado o con el almacenamiento bloqueado incluso
 * leer puede lanzar. Si falla, se cae a la deteccion, que es el comportamiento anterior
 * a este change; un fallo de almacenamiento no deja el sitio sin idioma.
 */
@Injectable({ providedIn: 'root' })
export class LangDetectorService {
  private transloco = inject(TranslocoService);
  private platformId = inject(PLATFORM_ID);
  private request = inject(REQUEST, { optional: true });

  /** Activa el idioma que manda la precedencia. Lo llama el `APP_INITIALIZER`. */
  detect(): void {
    this.transloco.setActiveLang(this.resolve());
  }

  /**
   * Activa un idioma por eleccion de la visitante y la recuerda, para que sobreviva a una
   * recarga. Es el punto de entrada del selector de la cabecera.
   */
  setLang(lang: SupportedLang): void {
    this.transloco.setActiveLang(lang);
    this.persist(lang);
  }

  private resolve(): SupportedLang {
    const stored = this.fromStorage();
    if (stored) {
      return stored;
    }

    return isPlatformBrowser(this.platformId) ? this.fromBrowser() : this.fromRequest();
  }

  /** `null` cuando no hay nada guardado, lo guardado no es un idioma servible, o leer lanza. */
  private fromStorage(): SupportedLang | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      return isSupportedLang(stored) ? stored : null;
    } catch {
      // Almacenamiento bloqueado: se cae a la deteccion.
      return null;
    }
  }

  private persist(lang: SupportedLang): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Cuota llena o almacenamiento bloqueado: el idioma sigue activo en esta sesion,
      // simplemente no se recuerda. No hay nada que el visitante pueda hacer al respecto.
    }
  }

  private fromBrowser(): SupportedLang {
    const preferred = navigator.languages?.[0] ?? navigator.language ?? '';
    return extractLang(preferred);
  }

  private fromRequest(): SupportedLang {
    const header = this.request?.headers.get('accept-language') ?? '';
    // Accept-Language: es-419,es;q=0.9,en;q=0.8 — take the first entry
    const first = header.split(',')[0]?.trim() ?? '';
    return extractLang(first);
  }
}
