/**
 * Clases del ancla «Pedir por WhatsApp» (design D-6): copia de las del primitivo `app-button`
 * primario `md`, que solo renderiza `<button>`. Es la tercera copia (`hero.const.ts`,
 * `workshop.const.ts`); el roadmap recoge que `app-button` necesita un modo ancla.
 * `min-h-11` fija los 44 px de alto aunque cambie el `line-height`. Padding lateral `px-sm` y
 * `whitespace-nowrap`: con `px-cta-x` el texto («Pedir por WhatsApp») no cabe en los 232 px
 * interiores de la tarjeta a 1280 px y se partia en dos lineas (60 px de alto).
 */
export const JEWELRY_CTA_CLASSES =
  'inline-flex min-h-11 whitespace-nowrap items-center justify-center gap-xs cursor-pointer rounded-field bg-deep-moss px-sm py-cta-y font-sans text-cta uppercase tracking-cta text-on-primary transition-all duration-300 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
