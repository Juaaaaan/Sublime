/**
 * Etiquetas redondeadas de `/cuidados` (D-10 de `care-times-update`). No encajan en
 * `app-badge` (9999px de radio, otros rellenos y tracking) ni en `app-chip` (es un control con
 * estado). Una constante por variante, como `CALLOUT_CLASSES`.
 *
 * Medidas del frame: cabecera 14/6px, 12px/700, tracking 0,1em y borde de 1px; insignia de
 * linea 12/4px con tracking 0,05em; etiqueta oscura 12/4px con borde de 1px. El radio es
 * `rounded-chip` (12px): el `rounded-full` del frame no es una pildora.
 */
export type CarePillVariant = 'hero' | 'line' | 'shipping';

const BASE = 'flex w-fit items-center rounded-chip text-label-sm font-bold uppercase';

export const CARE_PILL_CLASSES: Record<CarePillVariant, string> = {
  hero: `${BASE} mx-auto border border-secondary-fixed bg-secondary-container/70 px-3.5 py-chip-y tracking-eyebrow text-on-secondary-container`,
  line: `${BASE} bg-secondary-fixed px-3 py-1 tracking-label text-deep-moss`,
  shipping: `${BASE} mx-auto border border-forest-mist/20 bg-surface-container-highest/20 px-3 py-1 tracking-eyebrow text-forest-mist`,
};
