import { computed, inject, Injectable, PLATFORM_ID, REQUEST } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { tap } from 'rxjs';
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
 * Es la **unica puerta** del idioma: quien lo activa, quien lo persiste y quien expone
 * cual esta activo (`activeLang`). El selector de la cabecera leia de
 * `transloco.langChanges$` y escribia por aqui, con lo que un `setActiveLang()` directo
 * en cualquier otro sitio dejaba `<html lang>` y `localStorage` desincronizados. Ahora el
 * servicio se suscribe una vez a `langChanges$`, de modo que el atributo del documento
 * sigue al idioma activo pase lo que pase y venga de donde venga.
 *
 * Ademas mantiene `<html lang>` en sincronia con el idioma activo. No es cosmetico: un
 * lector de pantalla elige la voz por ese atributo, asi que servir espanol declarando
 * `lang="en"` hace que «Cuidados y Tiempos» se pronuncie con fonetica inglesa. Es el
 * criterio 3.1.1 de WCAG, nivel A. Se escribe por `DOCUMENT`, que existe tambien en
 * servidor, de modo que el HTML prerenderizado ya sale con el idioma correcto y no hay
 * que esperar a que hidrate.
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
  private document = inject(DOCUMENT);

  /**
   * Unica suscripcion a `langChanges$`. `langChanges$` emite el idioma activo al
   * suscribirse, asi que el documento queda declarado desde la construccion del servicio
   * y vuelve a quedarlo en cada cambio, venga de `detect()`, de `setLang()` o de un
   * `setActiveLang()` ajeno.
   */
  private readonly activeLangSource = toSignal(
    this.transloco.langChanges$.pipe(tap((lang) => (this.document.documentElement.lang = lang))),
    { initialValue: this.transloco.getActiveLang() },
  );

  /**
   * Idioma activo, de solo lectura. Es la senal que consume el selector de la cabecera:
   * asi refleja tambien el idioma que resolvio la deteccion al arrancar, sin que el
   * componente tenga que hablar con Transloco por su cuenta.
   *
   * El efecto secundario —declarar el idioma en el documento— va en el `tap` de la
   * suscripcion y no en un `effect()`: un `effect()` no se vacia durante el renderizado en
   * servidor, asi que el HTML prerenderizado saldria con el `lang` del cascaron.
   */
  readonly activeLang = computed<SupportedLang>(() => this.activeLangSource() as SupportedLang);

  /** Activa el idioma que manda la precedencia. Lo llama `provideAppInitializer`. */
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
