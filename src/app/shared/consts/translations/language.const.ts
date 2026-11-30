/**
 * Contrato del idioma del sitio (decisiones D-4, D-5 y D-6 del change `layout-navbar-footer`).
 *
 * Vive en `shared/consts` y no dentro del servicio porque lo consumen las dos capas: el
 * detector de `core` resuelve la precedencia con estos valores, y el selector de la
 * cabecera recorre `LANGUAGE_OPTIONS` para dibujar sus dos controles. Tenerlo en un solo
 * sitio es lo que evita que la lista de idiomas se escriba dos veces.
 */

/** Idiomas que el sitio sabe servir. Coincide con `availableLangs` de `app.config.ts`. */
export const SUPPORTED_LANGS = ['en', 'es'] as const;

export type SupportedLang = (typeof SUPPORTED_LANGS)[number];

/**
 * Ultimo recurso de la precedencia. Es `es` desde la decision D2: el contenido se escribe
 * en espanol, asi que quien llega con un navegador en un idioma que no servimos ve espanol.
 */
export const FALLBACK_LANG: SupportedLang = 'es';

/** Clave de `localStorage` donde se recuerda la eleccion. */
export const LANG_STORAGE_KEY = 'sublime.lang';

/** `true` si el valor es uno de los idiomas disponibles. Protege de un almacenamiento manipulado. */
export function isSupportedLang(value: string | null | undefined): value is SupportedLang {
  return !!value && (SUPPORTED_LANGS as readonly string[]).includes(value);
}

/**
 * Los dos controles del selector, en el orden en que se muestran: primero el idioma del
 * contenido original.
 *
 * `code` es el texto visible —un codigo de idioma, no texto de interfaz, asi que no pasa
 * por i18n—. Las dos claves son el **resto** del nombre accesible, que se lee despues del
 * codigo visible: el criterio 2.5.3 de WCAG pide que el nombre accesible empiece por el
 * texto visible, porque quien usa control por voz dice «pulsa ES». Con el codigo
 * `aria-hidden` y el nombre «Cambiar a español» no habia forma de accionarlo por voz.
 *
 * Son dos y no una porque el control del idioma activo no ofrece un cambio: anunciar
 * «Cambiar a español» con `aria-pressed="true"` se contradice. El activo dice su idioma y
 * su estado; el otro, la accion.
 */
export const LANGUAGE_OPTIONS = [
  {
    code: 'es',
    switchToKey: 'language.switchTo.es',
    selectedKey: 'language.selected.es',
  },
  {
    code: 'en',
    switchToKey: 'language.switchTo.en',
    selectedKey: 'language.selected.en',
  },
] as const satisfies readonly {
  code: SupportedLang;
  switchToKey: string;
  selectedKey: string;
}[];
