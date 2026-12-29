import { expect, test, type Page } from '@playwright/test';

// Las medidas de «En el taller» son las de la rejilla, que es lo que ve quien pide menos
// movimiento; el relato con scroll se prueba en `workshop-story.spec.ts`.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

/**
 * Tarea 7.2 del change `home-redesign`: la portada a 1280px **medida** contra las tablas de
 * `design.md`, seccion por seccion. No hay acceso al frame, asi que la referencia son esas
 * tablas; cada fila lleva el numero de seccion y la medida que pide.
 *
 * Se mide con `getComputedStyle` y `getBoundingClientRect`, no con la cadena de clases: una
 * clase puede compilar a otra cosa (el frame escribe `max-w-lg`, que aqui son 48px).
 *
 * Una fila con `deviation` es una diferencia **conocida y aceptada**: `want` es lo que pide
 * `design.md` y `got` lo que hay; la fila afirma `got`, de modo que si alguien la arregla, el
 * caso avisa de que la nota ya no hace falta.
 */

type Check = {
  section: string;
  what: string;
  /** Selector CSS; se mide el primer elemento. */
  sel: string;
  /** `w`, `h`, `ratio`, `cols`, `left`/`top` relativos al contenedor `rel`, o una propiedad CSS. */
  get: string;
  want: number | string;
  /** Selector del contenedor para `left`/`top`/`bottom`/`right` relativos. */
  rel?: string;
  tol?: number;
  /** Lo que hay de verdad cuando se sabe que no coincide con `want`, y por que. */
  deviation?: { got: number | string; why: string };
};

const C = (
  section: string,
  what: string,
  sel: string,
  get: string,
  want: number | string,
  extra: Partial<Check> = {},
): Check => ({ section, what, sel, get, want, ...extra });

const CHECKS: Check[] = [
  // 1. Hero partido 6/6
  C('1 Hero', 'seccion: ancho', 'app-hero section', 'w', 1200),
  C('1 Hero', 'seccion: padding lateral', 'app-hero section', 'paddingLeft', 32),
  C('1 Hero', 'seccion: padding superior', 'app-hero section', 'paddingTop', 32),
  C('1 Hero', 'seccion: padding inferior (lg)', 'app-hero section', 'paddingBottom', 96),
  C('1 Hero', 'rejilla: gap (lg)', 'app-hero section > div', 'columnGap', 48),
  C('1 Hero', 'columna de texto: ancho (6 de 12)', 'app-hero section > div > div', 'w', 544),
  C('1 Hero', 'columna de imagen: ancho (6 de 12)', 'app-hero figure', 'w', 544),
  C('1 Hero', 'antecabeza: tamano', 'app-hero p', 'fontSize', 12),
  C('1 Hero', 'antecabeza: peso', 'app-hero p', 'fontWeight', 800),
  C('1 Hero', 'antecabeza: tracking (tracking-widest = 0.1em)', 'app-hero p', 'letterSpacing', 1.2),
  C('1 Hero', 'punto: ancho', 'app-hero p > span', 'w', 8),
  C('1 Hero', 'titular: tamano', 'app-hero h1', 'fontSize', 48),
  C('1 Hero', 'titular: peso', 'app-hero h1', 'fontWeight', 700),
  C('1 Hero', 'subtitulo: tamano', 'app-hero h1 + p', 'fontSize', 24),
  C('1 Hero', 'subtitulo: peso', 'app-hero h1 + p', 'fontWeight', 300),
  C('1 Hero', 'subtitulo: estilo', 'app-hero h1 + p', 'fontStyle', 'italic'),
  C('1 Hero', 'entradilla: tamano', 'app-hero h1 + p + p', 'fontSize', 18),
  C('1 Hero', 'entradilla: ancho maximo (max-w-lead)', 'app-hero h1 + p + p', 'w', 448),
  C('1 Hero', 'CTA: padding horizontal', 'app-hero a[href="/joyeria"]', 'paddingLeft', 32),
  C('1 Hero', 'CTA: padding vertical', 'app-hero a[href="/joyeria"]', 'paddingTop', 14),
  C('1 Hero', 'CTA: radio', 'app-hero a[href="/joyeria"]', 'borderTopLeftRadius', 4),
  C('1 Hero', 'CTA: gap entre los dos', 'app-hero a[href="/joyeria"] + a', 'left', 16, {
    rel: 'app-hero a[href="/joyeria"]',
    get: 'gapRight',
  }),
  C('1 Hero', 'separacion titular / antecabeza', 'app-hero h1', 'gapAbove', 24),
  C('1 Hero', 'separacion subtitulo / titular (space-y-3)', 'app-hero h1 + p', 'gapAbove', 12),
  C('1 Hero', 'separacion entradilla / subtitulo', 'app-hero h1 + p + p', 'gapAbove', 24),
  // 24 de la columna + 8 de `pt-2` propio del CTA
  C('1 Hero', 'separacion CTA / entradilla', 'app-hero h1 + p + p + div', 'gapAbove', 32),
  // 24 de la columna + 24 de `pt-6` propio de las cifras
  C('1 Hero', 'separacion cifras / CTA', 'app-hero .grid-cols-3', 'gapAbove', 48),
  C('1 Hero', 'cifras: columnas', 'app-hero .grid-cols-3', 'cols', 3),
  C('1 Hero', 'cifras: gap', 'app-hero .grid-cols-3', 'columnGap', 16),
  C('1 Hero', 'cifra: tamano', 'app-hero .grid-cols-3 p', 'fontSize', 24),
  C('1 Hero', 'imagen: proporcion 4/5', 'app-hero figure', 'ratio', 0.8, { tol: 0.01 }),
  C('1 Hero', 'imagen: radio', 'app-hero figure', 'borderTopLeftRadius', 8),
  C('1 Hero', 'ficha: margen izquierdo', 'app-hero figcaption', 'left', 24, {
    rel: 'app-hero figure',
  }),
  C('1 Hero', 'ficha: margen inferior', 'app-hero figcaption', 'bottom', 24, {
    rel: 'app-hero figure',
  }),
  C('1 Hero', 'ficha: padding', 'app-hero figcaption', 'paddingTop', 16),
  C('1 Hero', 'ficha: radio', 'app-hero figcaption', 'borderTopLeftRadius', 4),

  // 2. Banda de cita
  C('2 Banda', 'banda: ancho completo', 'app-quote-band section', 'w', 1280),
  C('2 Banda', 'banda: padding vertical', 'app-quote-band section', 'paddingTop', 32),
  C('2 Banda', 'banda: margen vertical', 'app-quote-band section', 'marginTop', 24),
  C('2 Banda', 'banda: filete superior', 'app-quote-band section', 'borderTopWidth', 1),
  C('2 Banda', 'contenido: ancho', 'app-quote-band section > div', 'w', 1200),
  C('2 Banda', 'contenido: gap', 'app-quote-band section > div', 'columnGap', 12),
  C('2 Banda', 'punto: ancho', 'app-quote-band section span', 'w', 8),
  C('2 Banda', 'cita: tamano (desktop)', 'app-quote-band p', 'fontSize', 18),
  C('2 Banda', 'cita: peso', 'app-quote-band p', 'fontWeight', 300),
  C('2 Banda', 'cita: estilo', 'app-quote-band p', 'fontStyle', 'italic'),

  // 3. The Botanical Elements
  C('3 Elements', 'seccion: ancho', 'app-category-tabs section', 'w', 1200),
  C('3 Elements', 'seccion: padding vertical', 'app-category-tabs section', 'paddingTop', 64),
  C('3 Elements', 'seccion: padding lateral', 'app-category-tabs section', 'paddingLeft', 32),
  C('3 Elements', 'antecabeza: tamano', 'app-category-tabs header p', 'fontSize', 12),
  C('3 Elements', 'antecabeza: peso', 'app-category-tabs header p', 'fontWeight', 700),
  C('3 Elements', 'h2: tamano', 'app-category-tabs h2', 'fontSize', 32),
  C('3 Elements', 'h2: separacion de la antecabeza', 'app-category-tabs h2', 'marginTop', 4),
  C('3 Elements', 'cabecera: separacion inferior', 'app-category-tabs header', 'marginBottom', 32),
  C(
    '3 Elements',
    'pildora: padding horizontal',
    'app-category-tabs li app-chip > *',
    'paddingLeft',
    16,
  ),
  C(
    '3 Elements',
    'pildora: padding vertical',
    'app-category-tabs li app-chip > *',
    'paddingTop',
    6,
  ),
  C('3 Elements', 'pildora: radio', 'app-category-tabs li app-chip > *', 'borderTopLeftRadius', 12),
  C('3 Elements', 'mosaico: gap', 'app-category-tabs section > div', 'columnGap', 24),
  C('3 Elements', 'mosaico: columnas', 'app-category-tabs section > div', 'cols', 12),
  C(
    '3 Elements',
    'tarjeta 1: ancho (7 col)',
    'app-category-tabs section > div > :nth-child(1)',
    'w',
    652.67,
    {
      tol: 0.1,
    },
  ),
  C(
    '3 Elements',
    'tarjeta 2: ancho (5 col)',
    'app-category-tabs section > div > :nth-child(2)',
    'w',
    459.33,
    {
      tol: 0.1,
    },
  ),
  C(
    '3 Elements',
    'tarjeta 1: proporcion 16/10',
    'app-category-tabs section > div > :nth-child(1)',
    'ratio',
    1.6,
    {
      tol: 0.01,
    },
  ),
  C(
    '3 Elements',
    'tarjeta 1: radio',
    'app-category-tabs section > div > :nth-child(1)',
    'borderTopLeftRadius',
    8,
  ),
  C(
    '3 Elements',
    'tarjeta 1: padding del texto',
    'app-category-tabs a > span:last-child',
    'paddingLeft',
    32,
  ),
  C('3 Elements', 'tarjeta 1: titulo', 'app-category-tabs a h3', 'fontSize', 32),

  // 4. Latest Release
  C('4 Latest', 'seccion: padding vertical', 'app-featured-products section', 'paddingTop', 64),
  C('4 Latest', 'h2: tamano', 'app-featured-products h2', 'fontSize', 32),
  C(
    '4 Latest',
    'cabecera: separacion inferior',
    'app-featured-products header',
    'marginBottom',
    32,
  ),
  C('4 Latest', 'rejilla: columnas', 'app-featured-products article', 'cols', 3, {
    get: 'parentCols',
  }),
  C('4 Latest', 'rejilla: gap', 'app-featured-products article', 'parentGap', 32, {
    get: 'parentGap',
  }),
  C('4 Latest', 'tarjeta: radio', 'app-featured-products article', 'borderTopLeftRadius', 8),
  C('4 Latest', 'imagen: proporcion cuadrada', 'app-featured-products article > app-card-media', 'ratio', 1, {
    tol: 0.01,
  }),
  C('4 Latest', 'imagen: radio', 'app-featured-products article > app-card-media', 'borderTopLeftRadius', 8),
  C(
    '4 Latest',
    'distintivo: margen izquierdo',
    'app-featured-products article > app-card-media > span:last-child',
    'left',
    12,
    {
      rel: 'app-featured-products article > app-card-media',
    },
  ),
  C(
    '4 Latest',
    'distintivo: margen superior',
    'app-featured-products article > app-card-media > span:last-child',
    'top',
    12,
    {
      rel: 'app-featured-products article > app-card-media',
    },
  ),
  C('4 Latest', 'nombre: tamano', 'app-featured-products article h3', 'fontSize', 24),
  C('4 Latest', 'precio: tamano', 'app-featured-products article h3 + p', 'fontSize', 18),
  C('4 Latest', 'precio: peso', 'app-featured-products article h3 + p', 'fontWeight', 700),
  C(
    '4 Latest',
    'descripcion: estilo',
    'app-featured-products article > div:last-child > p',
    'fontStyle',
    'italic',
  ),

  // 5. En el taller
  C('5 Taller', 'seccion: padding vertical (lg)', 'app-workshop section', 'paddingTop', 96),
  C('5 Taller', 'cabecera: separacion inferior', 'app-workshop header', 'marginBottom', 48),
  C('5 Taller', 'antecabeza: peso', 'app-workshop header p', 'fontWeight', 700),
  C('5 Taller', 'h2: tamano', 'app-workshop h2', 'fontSize', 48),
  C('5 Taller', 'entradilla: tamano', 'app-workshop h2 + p', 'fontSize', 18),
  C('5 Taller', 'entradilla: estilo', 'app-workshop h2 + p', 'fontStyle', 'italic'),
  C('5 Taller', 'galeria: gap', '[data-testid="workshop-gallery"]', 'columnGap', 24),
  C('5 Taller', 'galeria: columnas', '[data-testid="workshop-gallery"]', 'cols', 12),
  C(
    '5 Taller',
    'marco 1: ancho (7 col)',
    '[data-testid="workshop-gallery"] > :nth-child(1)',
    'w',
    652.67,
    { tol: 0.1 },
  ),
  C(
    '5 Taller',
    'marco 1: proporcion 16/10',
    '[data-testid="workshop-gallery"] > :nth-child(1)',
    'ratio',
    1.6,
    { tol: 0.01 },
  ),
  C(
    '5 Taller',
    'marco 2: ancho (5 col)',
    '[data-testid="workshop-gallery"] > :nth-child(2)',
    'w',
    459.33,
    { tol: 0.1 },
  ),
  C(
    '5 Taller',
    'marco 2: proporcion 4/3',
    '[data-testid="workshop-gallery"] > :nth-child(2)',
    'ratio',
    1.3333,
    { tol: 0.01 },
  ),
  C(
    '5 Taller',
    'marco 3: ancho (5 col)',
    '[data-testid="workshop-gallery"] > :nth-child(3)',
    'w',
    459.33,
    { tol: 0.1 },
  ),
  C(
    '5 Taller',
    'marco 3: proporcion cuadrada',
    '[data-testid="workshop-gallery"] > :nth-child(3)',
    'ratio',
    1,
    { tol: 0.01 },
  ),
  C(
    '5 Taller',
    'marco 4: ancho (7 col)',
    '[data-testid="workshop-gallery"] > :nth-child(4)',
    'w',
    652.67,
    { tol: 0.1 },
  ),
  C(
    '5 Taller',
    'marco 4: proporcion 16/10',
    '[data-testid="workshop-gallery"] > :nth-child(4)',
    'ratio',
    1.6,
    { tol: 0.01 },
  ),
  C(
    '5 Taller',
    'marcos: radio',
    '[data-testid="workshop-gallery"] > :nth-child(1)',
    'borderTopLeftRadius',
    8,
  ),
  C(
    '5 Taller',
    'CTA: separacion de la galeria',
    'app-workshop section > div:last-child',
    'marginTop',
    48,
  ),
  C('5 Taller', 'CTA: gap', 'app-workshop section > div:last-child', 'columnGap', 16),
  C(
    '5 Taller',
    'CTA: padding horizontal',
    'app-workshop section > div:last-child a',
    'paddingLeft',
    32,
  ),
  C('5 Taller', 'CTA: radio', 'app-workshop section > div:last-child a', 'borderTopLeftRadius', 4),

  // 6. Craft as Relaxation
  C('6 Craft', 'seccion: padding vertical', 'app-craft-relaxation section', 'paddingTop', 64),
  C('6 Craft', 'rejilla: gap (lg)', 'app-craft-relaxation section > div', 'columnGap', 48),
  C(
    '6 Craft',
    'columna de texto: ancho (6 de 12)',
    'app-craft-relaxation section > div > div',
    'w',
    544,
  ),
  C('6 Craft', 'imagen: ancho (6 de 12)', 'app-craft-relaxation figure', 'w', 544),
  C('6 Craft', 'antecabeza: peso', 'app-craft-relaxation p', 'fontWeight', 700),
  C('6 Craft', 'h2: tamano', 'app-craft-relaxation h2', 'fontSize', 48),
  C('6 Craft', 'h2: separacion de la antecabeza', 'app-craft-relaxation h2', 'marginTop', 4),
  C('6 Craft', 'cita: tamano', 'app-craft-relaxation h2 + p', 'fontSize', 24),
  C('6 Craft', 'cita: peso', 'app-craft-relaxation h2 + p', 'fontWeight', 300),
  C('6 Craft', 'cuerpo: tamano', 'app-craft-relaxation section > div > div > p', 'fontSize', 18),
  C('6 Craft', 'proceso: gap entre pasos', 'app-craft-relaxation ol', 'rowGap', 16),
  C('6 Craft', 'proceso: titulo de paso', 'app-craft-relaxation ol h3', 'fontSize', 16),
  C('6 Craft', 'proceso: peso del titulo', 'app-craft-relaxation ol h3', 'fontWeight', 600),
  C('6 Craft', 'proceso: texto', 'app-craft-relaxation ol p', 'fontSize', 14),
  C('6 Craft', 'imagen: proporcion 4/3', 'app-craft-relaxation figure', 'ratio', 1.3333, {
    tol: 0.01,
  }),
  C('6 Craft', 'imagen: radio', 'app-craft-relaxation figure', 'borderTopLeftRadius', 8),

  // 7. Garantias
  C('7 Garantias', 'seccion: padding superior', 'app-guarantees-band section', 'paddingTop', 48),
  C('7 Garantias', 'seccion: padding inferior', 'app-guarantees-band section', 'paddingBottom', 80),
  C('7 Garantias', 'tarjeta: padding (lg)', 'app-guarantees-band section > div', 'paddingTop', 48),
  C('7 Garantias', 'tarjeta: radio', 'app-guarantees-band section > div', 'borderTopLeftRadius', 8),
  C('7 Garantias', 'rejilla: columnas', 'app-guarantees-band ul', 'cols', 3),
  C('7 Garantias', 'rejilla: gap', 'app-guarantees-band ul', 'columnGap', 32),
  C('7 Garantias', 'elemento: gap', 'app-guarantees-band li', 'columnGap', 16),
  C('7 Garantias', 'caja de icono: ancho', 'app-guarantees-band li > span', 'w', 48),
  C(
    '7 Garantias',
    'caja de icono: radio',
    'app-guarantees-band li > span',
    'borderTopLeftRadius',
    4,
  ),
  C('7 Garantias', 'titulo: tamano', 'app-guarantees-band h3', 'fontSize', 18),
  C('7 Garantias', 'titulo: peso', 'app-guarantees-band h3', 'fontWeight', 600),
  C('7 Garantias', 'texto: tamano', 'app-guarantees-band h3 + p', 'fontSize', 14),
  C('7 Garantias', 'texto: separacion del titulo', 'app-guarantees-band h3 + p', 'marginTop', 4),

  // ── Huecos verticales entre bloques hermanos, secciones 3 a 7 (estructura «autoridad» de design.md) ──

  // 3. Elements: antecabeza -> h2 4; cabecera -> mosaico 32; pildoras a la derecha y alineadas por abajo
  C('3 Elements', 'hueco antecabeza / h2', 'app-category-tabs h2', 'gapAbove', 4),
  C('3 Elements', 'hueco cabecera / mosaico', 'app-category-tabs header + div', 'gapAbove', 32),
  C(
    '3 Elements',
    'pildoras en la fila del titulo (alineadas por abajo)',
    'app-category-tabs header > ul',
    'bottom',
    0,
    {
      rel: 'app-category-tabs header > div',
    },
  ),
  C(
    '3 Elements',
    'tarjeta: hueco antecabeza / h3',
    'app-category-tabs a > span:last-child > h3',
    'gapAbove',
    4,
  ),
  C(
    '3 Elements',
    'tarjeta: hueco h3 / descripcion',
    'app-category-tabs a > span:last-child > h3 + span',
    'gapAbove',
    4,
  ),
  C(
    '3 Elements',
    'tarjeta: hueco descripcion / enlace',
    'app-category-tabs a > span:last-child > h3 + span + span',
    'gapAbove',
    16,
  ),
  C('3 Elements', 'mosaico: gap vertical', 'app-category-tabs section > div', 'rowGap', 24),

  // 4. Latest Release
  // La region viva (`sr-only`, fuera de flujo) va entre la cabecera y la rejilla: no son hermanos contiguos.
  C(
    '4 Latest',
    'hueco cabecera / rejilla',
    'app-featured-products section > div',
    'gapBelowRel',
    32,
    {
      rel: 'app-featured-products header',
    },
  ),
  C('4 Latest', 'cabecera: en fila', 'app-featured-products header', 'flexDirection', 'row'),
  C('4 Latest', 'tarjeta: sin relleno propio', 'app-featured-products article', 'paddingLeft', 0),
  C('4 Latest', 'tarjeta: ancho (1 de 3)', 'app-featured-products article', 'w', 357.33, {
    tol: 0.1,
  }),
  C(
    '4 Latest',
    'imagen: ocupa todo el ancho de la columna',
    'app-featured-products article > app-card-media:first-child',
    'w',
    357.33,
    { tol: 0.1 },
  ),
  C(
    '4 Latest',
    'cuerpo: 16px arriba (pt-4)',
    'app-featured-products article > div:last-child',
    'paddingTop',
    16,
  ),
  C(
    '4 Latest',
    'cuerpo: hueco imagen / cuerpo',
    'app-featured-products article > div:last-child',
    'gapAbove',
    0,
  ),
  C(
    '4 Latest',
    'cuerpo: hueco fila nombre / descripcion',
    'app-featured-products article > div:last-child > p',
    'gapAbove',
    4,
  ),
  C(
    '4 Latest',
    'cuerpo: alineado con la imagen',
    'app-featured-products article > div:last-child',
    'left',
    0,
    {
      rel: 'app-featured-products article > app-card-media:first-child',
    },
  ),

  // 5. En el taller
  C('5 Taller', 'hueco antecabeza / h2 (space-y-2)', 'app-workshop header h2', 'gapAbove', 8),
  C('5 Taller', 'hueco h2 / entradilla (space-y-2)', 'app-workshop header h2 + p', 'gapAbove', 8),
  C('5 Taller', 'entradilla: ancho 576 (max-w-lead-lg)', 'app-workshop header h2 + p', 'w', 576),
  C('5 Taller', 'cabecera: en fila', 'app-workshop header', 'flexDirection', 'row'),
  C('5 Taller', 'hueco cabecera / galeria', 'app-workshop header + div', 'gapAbove', 48),
  C('5 Taller', 'hueco galeria / CTA', 'app-workshop section > div:last-child', 'gapAbove', 48),
  C('5 Taller', 'galeria: gap vertical', '[data-testid="workshop-gallery"]', 'rowGap', 24),

  // 6. Craft as Relaxation: cabecera -> cuerpo 24, cuerpo -> proceso 32, proceso -> enlace 32
  C('6 Craft', 'hueco antecabeza / h2', 'app-craft-relaxation h2', 'gapAbove', 4),
  C('6 Craft', 'hueco h2 / cita', 'app-craft-relaxation h2 + p', 'gapAbove', 4),
  C(
    '6 Craft',
    'hueco cabecera / cuerpo (space-y-6)',
    'app-craft-relaxation section > div > div > p',
    'gapAbove',
    24,
  ),
  C(
    '6 Craft',
    'hueco cuerpo / proceso (24 + pt-2)',
    'app-craft-relaxation section > div > div > ol',
    'gapAbove',
    32,
  ),
  C(
    '6 Craft',
    'hueco proceso / enlace (24 + pt-2)',
    'app-craft-relaxation section > div > div > a',
    'gapAbove',
    32,
  ),
  C('6 Craft', 'paso: gap numero / texto', 'app-craft-relaxation ol li', 'columnGap', 16),
  C('6 Craft', 'paso: numero a 2px (pt-0.5)', 'app-craft-relaxation ol li > span', 'paddingTop', 2),
  C('6 Craft', 'paso: hueco titulo / texto', 'app-craft-relaxation ol h3 + p', 'gapAbove', 4),

  // 7. Garantias
  C('7 Garantias', 'hueco titulo / texto', 'app-guarantees-band h3 + p', 'gapAbove', 4),
  C('7 Garantias', 'rejilla: gap vertical', 'app-guarantees-band ul', 'rowGap', 32),
  C(
    '7 Garantias',
    'tarjeta: padding inferior (lg)',
    'app-guarantees-band section > div',
    'paddingBottom',
    48,
  ),
];

/** A 800px (`md:` si, `lg:` no): donde el frame ya esta en fila o en rejilla y nosotros no lo estabamos. */
const CHECKS_800: Check[] = [
  C('3 Elements', 'cabecera: en fila desde md', 'app-category-tabs header', 'flexDirection', 'row'),
  C(
    '3 Elements',
    'pildoras en la fila del titulo (alineadas por abajo)',
    'app-category-tabs header > ul',
    'bottom',
    0,
    {
      rel: 'app-category-tabs header > div',
    },
  ),
  C('3 Elements', 'hueco cabecera / mosaico', 'app-category-tabs header + div', 'gapAbove', 32),
  C('3 Elements', 'mosaico: columnas desde md', 'app-category-tabs section > div', 'cols', 12),
  C('3 Elements', 'tarjeta 1: titulo desde md', 'app-category-tabs a h3', 'fontSize', 32),
  C(
    '3 Elements',
    'tarjeta 1: ancho (7 col)',
    'app-category-tabs section > div > :nth-child(1)',
    'w',
    419.33,
    { tol: 0.1 },
  ),
  C(
    '3 Elements',
    'tarjeta 2: ancho (5 col)',
    'app-category-tabs section > div > :nth-child(2)',
    'w',
    292.67,
    { tol: 0.1 },
  ),
  // Entre `md` y `lg` la tarjeta lisa no se estira hasta la de foto: arranca a su altura y mide
  // lo que mide su texto.
  C(
    '3 Elements',
    'tarjeta 2: alineada arriba con la 1',
    'app-category-tabs section > div > :nth-child(2)',
    'top',
    0,
    { rel: 'app-category-tabs section > div > :nth-child(1)' },
  ),
  C(
    '3 Elements',
    'tarjeta 2: sin hueco sobre el texto',
    'app-category-tabs section > div > :nth-child(2) > span',
    'top',
    0,
    { rel: 'app-category-tabs section > div > :nth-child(2)' },
  ),
  C('4 Latest', 'rejilla: 3 columnas desde md', 'app-featured-products article', 'cols', 3, {
    get: 'parentCols',
  }),
  C('4 Latest', 'tarjeta: ancho (1 de 3)', 'app-featured-products article', 'w', 224, { tol: 0.1 }),
  C(
    '4 Latest',
    'imagen: ocupa todo el ancho de la columna',
    'app-featured-products article > app-card-media:first-child',
    'w',
    224,
    { tol: 0.1 },
  ),
  C(
    '4 Latest',
    'cuerpo: 16px arriba (pt-4)',
    'app-featured-products article > div:last-child',
    'paddingTop',
    16,
  ),
  C(
    '4 Latest',
    'cuerpo: hueco fila nombre / descripcion',
    'app-featured-products article > div:last-child > p',
    'gapAbove',
    4,
  ),
  C('5 Taller', 'cabecera: en fila desde md', 'app-workshop header', 'flexDirection', 'row'),
  C('5 Taller', 'hueco antecabeza / h2 (space-y-2)', 'app-workshop header h2', 'gapAbove', 8),
  C('5 Taller', 'hueco h2 / entradilla (space-y-2)', 'app-workshop header h2 + p', 'gapAbove', 8),
  C('5 Taller', 'entradilla: ancho 576 (max-w-lead-lg)', 'app-workshop header h2 + p', 'w', 576),
  C('5 Taller', 'hueco cabecera / galeria', 'app-workshop header + div', 'gapAbove', 48),
  // Tres columnas desde `lg`: a 800 cada texto quedaba en unos 130px.
  C('7 Garantias', 'rejilla: una columna hasta lg', 'app-guarantees-band ul', 'cols', 1),
];

/** A 390px: por debajo de `md:` la cabecera de «Elements» se apila con 16px entre titulo y pildoras. */
const CHECKS_390: Check[] = [
  C('3 Elements', 'cabecera: apilada', 'app-category-tabs header', 'flexDirection', 'column'),
  C(
    '3 Elements',
    'hueco titulo / pildoras (gap-4)',
    'app-category-tabs header > ul',
    'gapAbove',
    16,
  ),
  C('3 Elements', 'mosaico: una columna', 'app-category-tabs section > div', 'cols', 1),
  C('3 Elements', 'tarjeta 1: titulo bajo md', 'app-category-tabs a h3', 'fontSize', 24),
  C('4 Latest', 'rejilla: una columna', 'app-featured-products article', 'cols', 1, {
    get: 'parentCols',
  }),
  C('5 Taller', 'cabecera: apilada', 'app-workshop header', 'flexDirection', 'column'),
  C('7 Garantias', 'rejilla: una columna', 'app-guarantees-band ul', 'cols', 1),
];

async function measureAll(page: Page, checks: Check[]): Promise<(number | string | null)[]> {
  return page.evaluate((list) => {
    return list.map((c) => {
      const el = document.querySelector(c.sel) as HTMLElement | null;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const rel = c.rel ? (document.querySelector(c.rel) as HTMLElement | null) : null;
      const rr = rel?.getBoundingClientRect();
      switch (c.get) {
        case 'w':
          return r.width;
        case 'h':
          return r.height;
        case 'ratio':
          return r.width / r.height;
        case 'cols':
          return cs.gridTemplateColumns.split(' ').length;
        case 'parentCols':
          return getComputedStyle(el.parentElement!).gridTemplateColumns.split(' ').length;
        case 'parentGap':
          return parseFloat(getComputedStyle(el.parentElement!).columnGap);
        case 'left':
          return r.left - rr!.left;
        case 'top':
          return r.top - rr!.top;
        case 'bottom':
          return rr!.bottom - r.bottom;
        case 'gapAbove':
          // Distancia al hermano anterior: lo que `design.md` llama «bloques separados 24px».
          return r.top - el.previousElementSibling!.getBoundingClientRect().bottom;
        case 'gapBelowRel':
          // Distancia entre el borde inferior de `rel` y el superior de `el`, sin ser hermanos.
          return r.top - rr!.bottom;
        case 'parentMarginBottom':
          return parseFloat(getComputedStyle(el.parentElement!).marginBottom);
        case 'parentAlignItems':
          return getComputedStyle(el.parentElement!).alignItems;
        case 'gapRight':
          // Distancia entre el borde derecho de `rel` y el izquierdo de `el`.
          return r.left - rr!.right;
        default: {
          const v = (cs as unknown as Record<string, string>)[c.get];
          const n = parseFloat(v);
          return /^-?[\d.]+(px)?$/.test(v) ? n : v;
        }
      }
    });
  }, checks);
}

/** Abre la portada al ancho dado, con tres productos de prueba para que «Latest Release» pinte tarjetas. */
async function openHome(page: Page, width: number): Promise<void> {
  await page.route('**/rest/v1/products*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(
        [0, 1, 2].map((i) => ({
          id: `p${i}`,
          name: `Pieza ${i}`,
          price: 40 + i,
          description: 'Descripcion de prueba.',
          is_active: true,
          created_at: '2026-01-01',
          category: { name: 'Pendientes', slug: 'pendientes' },
          collection: { name: 'Coleccion', slug: 'c' },
          images: [],
        })),
      ),
    }),
  );
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('app-featured-products article')).toHaveCount(3);
}

async function expectMeasurements(page: Page, checks: Check[], width: number): Promise<void> {
  const got = await measureAll(page, checks);
  const lines: string[] = [];
  const wrong: string[] = [];
  checks.forEach((c, i) => {
    const value = got[i];
    const near =
      typeof c.want === 'number' && typeof value === 'number'
        ? Math.abs(value - c.want) <= (c.tol ?? 0.5)
        : value === c.want;
    const known = c.deviation && value === c.deviation.got;
    const shown = typeof value === 'number' ? Math.round(value * 100) / 100 : value;
    lines.push(
      `${near ? 'ok   ' : known ? 'DESV ' : 'FALLA'} ${c.section.padEnd(11)} ${c.what.padEnd(52)} pide ${String(c.want).padStart(8)}  hay ${String(shown).padStart(8)}`,
    );
    if (!near && !known) wrong.push(`${c.section} ${c.what}: pide ${c.want}, hay ${shown}`);
  });
  console.log(`Medidas a ${width}px (${checks.length}):\n${lines.join('\n')}`);

  expect(wrong, 'medidas que no coinciden con design.md').toEqual([]);
}

test('the home at 1280px matches the measurements of design.md', async ({ page }) => {
  await openHome(page, 1280);
  await expectMeasurements(page, CHECKS, 1280);
});

test('the home at 800px matches the frame where it already switches at md', async ({ page }) => {
  await openHome(page, 800);
  await expectMeasurements(page, CHECKS_800, 800);
});

test('the home at 390px stacks what the frame stacks below md', async ({ page }) => {
  await openHome(page, 390);
  await expectMeasurements(page, CHECKS_390, 390);
});

/**
 * `design.md` no define el movil (la revision movil real es el change 15), asi que aqui solo
 * se afirma lo que no depende del diseno: que a 390px nada se sale por el lado y obligue a
 * desplazarse en horizontal.
 */
test('the home at 390px has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });

  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, 'la portada es mas ancha que la pantalla').toBeLessThanOrEqual(innerWidth);
});

/**
 * Tarea 4.1 del change `tote-bags-page`: `/tote-bags` a 1280px **medida** contra la tabla
 * «Estructura y espaciado reales del frame» de su `design.md`. La referencia son esas tablas
 * (sin acceso a Stitch ni a Figma); cada fila lleva el nodo del frame que mide.
 *
 * Una fila con `deviation` es una diferencia **conocida y decidida**, con su motivo; la fila
 * afirma lo que hay, de modo que si alguien la cambia el caso avisa de que la nota sobra.
 */
const TOTE_ROOT = 'app-tote-bags > div';
const TOTE_HEAD = 'app-tote-bags section:first-child';
const TOTE_GRID = 'app-tote-bags section:last-child > div:last-child';
const TOTE_CARD = 'app-tote-bag-card:first-child article';
const TOTE_PHOTO = 'app-tote-bag-card:first-child article > app-card-media:first-child';
const TOTE_BADGE_BOX = 'app-tote-bag-card:first-child article > app-card-media:first-child .left-4';
const TOTE_BADGE = 'app-tote-bag-card:first-child article > app-card-media:first-child .left-4 > span';

const CHECKS_TOTES: Check[] = [
  // `main` del frame: 1200 de caja con borde y 24 de relleno desde md
  C('main', 'caja de 1200 (box-sizing de borde)', TOTE_ROOT, 'w', 1200),
  C('main', 'relleno lateral (px-gutter en md)', TOTE_ROOT, 'paddingLeft', 24),
  C('main', 'relleno inferior (pb-section-gap)', TOTE_ROOT, 'paddingBottom', 80),
  // Cabecera
  C('cabecera', 'relleno vertical (py-24 desde md)', TOTE_HEAD, 'paddingTop', 96),
  C('cabecera', 'texto centrado', TOTE_HEAD, 'textAlign', 'center'),
  C('cabecera', 'h1: tamano', 'app-tote-bags h1', 'fontSize', 48),
  C('cabecera', 'h1: peso', 'app-tote-bags h1', 'fontWeight', 700),
  C('cabecera', 'h1: 24 hasta el parrafo (mb-6)', 'app-tote-bags h1', 'marginBottom', 24),
  C('cabecera', 'parrafo: tamano', 'app-tote-bags h1 + p', 'fontSize', 18),
  C('cabecera', 'parrafo: ancho maximo 672 (max-w-2xl)', 'app-tote-bags h1 + p', 'w', 672),
  // Seccion de rejilla
  C('seccion', '80 de margen inferior (mb-section-gap)', TOTE_GRID, 'parentMarginBottom', 80),
  C(
    'seccion',
    'fila de titulo: 32 hasta la rejilla (mb-8)',
    'app-tote-bags h2',
    'parentMarginBottom',
    32,
  ),
  C('seccion', 'h2: tamano', 'app-tote-bags h2', 'fontSize', 32),
  C('seccion', 'h2: peso', 'app-tote-bags h2', 'fontWeight', 600),
  C(
    'seccion',
    'fila de titulo: alineada por la linea base',
    'app-tote-bags h2',
    'parentAlignItems',
    'baseline',
  ),
  C('seccion', '160 hasta el pie (80 de margen + 80 de relleno)', 'footer', 'gapBelowRel', 160, {
    rel: 'app-tote-bags section:last-child',
  }),
  // Rejilla
  C('rejilla', '3 columnas desde md', TOTE_GRID, 'cols', 3),
  C('rejilla', 'gap de 24', TOTE_GRID, 'columnGap', 24),
  C('rejilla', 'ancho de la rejilla (1200 - 2 x 24)', TOTE_GRID, 'w', 1152),
  // Tarjeta
  C('tarjeta', 'ancho de columna (1152 - 48) / 3', TOTE_CARD, 'w', 368),
  C('tarjeta', 'relleno de 12 (p-3)', TOTE_CARD, 'paddingLeft', 12),
  C('tarjeta', 'borde de 1px', TOTE_CARD, 'borderTopWidth', 1),
  C('tarjeta', 'fondo blanco', TOTE_CARD, 'backgroundColor', 'rgb(255, 255, 255)'),
  C('tarjeta', 'radio: el frame pide 4', TOTE_CARD, 'borderTopLeftRadius', 4, {
    deviation: {
      got: 8,
      why: 'rounded-lg del sistema (8px, tarjetas de producto); el frame usa lg = 4px de su propia config',
    },
  }),
  C('tarjeta', 'justify-between', TOTE_CARD, 'justifyContent', 'space-between'),
  C('tarjeta', 'sin cursor de enlace', TOTE_CARD, 'cursor', 'auto'),
  // Foto
  C('foto', 'ancho: design.md dice 344 (368 - 24)', TOTE_PHOTO, 'w', 344, {
    deviation: {
      got: 342,
      why: 'design.md olvida el borde de 1px de la tarjeta: 368 - 2 de borde - 24 de relleno = 342, tambien en el frame (mismo border-box)',
    },
  }),
  C('foto', 'alto: cuadrado como el ancho (aspect-square)', TOTE_PHOTO, 'h', 344, {
    deviation: { got: 342, why: 'el mismo borde de 1px: cuadrado de 342' },
  }),
  C(
    'foto',
    'fondo surface-container-low #f3f5eb',
    TOTE_PHOTO,
    'backgroundColor',
    'rgb(243, 245, 235)',
  ),
  C('foto', 'radio de 4 (rounded)', TOTE_PHOTO, 'borderTopLeftRadius', 4),
  C('foto', '16 hasta el texto (mb-4)', TOTE_PHOTO, 'marginBottom', 16),
  // Insignia (la primera tarjeta lleva insignia `dtf`)
  C('insignia', 'contenedor a 16 del borde izquierdo de la foto', TOTE_BADGE_BOX, 'left', 16, {
    rel: TOTE_PHOTO,
  }),
  C('insignia', 'contenedor a 16 del borde superior de la foto', TOTE_BADGE_BOX, 'top', 16, {
    rel: TOTE_PHOTO,
  }),
  C('insignia', 'relleno horizontal 12 (px-3)', TOTE_BADGE, 'paddingLeft', 12),
  C('insignia', 'relleno vertical 4 (py-1)', TOTE_BADGE, 'paddingTop', 4),
  C('insignia', 'alto: design.md estima 20', TOTE_BADGE, 'h', 20, {
    deviation: {
      got: 24,
      why: 'es un <span> en linea como en el frame: su alto es el area de contenido de la fuente (16) + 8 de relleno; el 20 de design.md era una estimacion',
    },
  }),
  C('insignia', 'radio 12 (rounded-chip)', TOTE_BADGE, 'borderTopLeftRadius', 12),
  C('insignia', 'tamano 12', TOTE_BADGE, 'fontSize', 12),
  C('insignia', 'peso 600', TOTE_BADGE, 'fontWeight', 600),
  C('insignia', 'sin mayusculas (HTML del frame)', TOTE_BADGE, 'textTransform', 'none'),
  C(
    'insignia',
    'fondo secondary-container #d4e5c8',
    TOTE_BADGE,
    'backgroundColor',
    'rgb(212, 229, 200)',
  ),
  // Texto de la tarjeta
  // `align-items` computado sale como `flow-start` en este Chrome: se mide la consecuencia.
  C(
    'texto',
    'fila: el precio empieza a la altura del nombre (items-start)',
    'app-tote-bag-card:first-child article > div:last-child > span',
    'top',
    0,
    { rel: 'app-tote-bag-card:first-child h3' },
  ),
  C(
    'texto',
    'fila: gap de 16 entre texto y precio (desviacion defendida)',
    'app-tote-bag-card:first-child article > div:last-child',
    'columnGap',
    16,
  ),
  C('texto', 'h3: tamano 18', 'app-tote-bag-card:first-child h3', 'fontSize', 18),
  C('texto', 'h3: peso 600', 'app-tote-bag-card:first-child h3', 'fontWeight', 600),
  C(
    'texto',
    'h3: 4 hasta la descripcion (mb-1)',
    'app-tote-bag-card:first-child h3',
    'marginBottom',
    4,
  ),
  C('texto', 'descripcion: tamano 16', 'app-tote-bag-card:first-child h3 + p', 'fontSize', 16),
  C(
    'texto',
    'precio: tamano 14',
    'app-tote-bag-card:first-child article > div:last-child > span',
    'fontSize',
    14,
  ),
  C(
    'texto',
    'precio: peso 600',
    'app-tote-bag-card:first-child article > div:last-child > span',
    'fontWeight',
    600,
  ),
  C(
    'texto',
    'precio: color Deep Moss #2c3528',
    'app-tote-bag-card:first-child article > div:last-child > span',
    'color',
    'rgb(44, 53, 40)',
  ),
];

const CHECKS_TOTES_390: Check[] = [
  C('rejilla', 'una columna', TOTE_GRID, 'cols', 1),
  C('main', 'relleno lateral 16 (px-sm por debajo de md)', TOTE_ROOT, 'paddingLeft', 16),
  C('cabecera', 'relleno vertical 64 (py-16 por debajo de md)', TOTE_HEAD, 'paddingTop', 64),
  C('seccion', 'h2: variante movil de 28', 'app-tote-bags h2', 'fontSize', 28),
];

async function openTotes(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/tote-bags', { waitUntil: 'networkidle' });
  await expect(page.locator('app-tote-bag-card')).toHaveCount(11);
}

test('/tote-bags at 1280px matches the measurements of its design.md', async ({ page }) => {
  await openTotes(page, 1280);
  await expectMeasurements(page, CHECKS_TOTES, 1280);
});

test('/tote-bags at 390px stacks into one column and uses the mobile scale', async ({ page }) => {
  await openTotes(page, 390);
  await expectMeasurements(page, CHECKS_TOTES_390, 390);
});

test('every tote bag card of a row is as tall as the tallest, and none overflows its column', async ({
  page,
}) => {
  await openTotes(page, 1280);
  const rows = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('app-tote-bag-card article')).map((a) => {
      const r = a.getBoundingClientRect();
      return { top: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width) };
    });
    const byTop = new Map<number, { h: number; w: number }[]>();
    for (const c of cards) byTop.set(c.top, [...(byTop.get(c.top) ?? []), c]);
    return Array.from(byTop.values());
  });
  // 11 tarjetas en 3 columnas: 3 + 3 + 3 + 2.
  expect(rows.map((r) => r.length)).toEqual([3, 3, 3, 2]);
  for (const row of rows) {
    expect(new Set(row.map((c) => c.h)).size, 'tarjetas de una fila con alturas distintas').toBe(1);
    expect(row.every((c) => c.w === 368)).toBe(true);
  }
});

test('/tote-bags at 390px has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/tote-bags', { waitUntil: 'networkidle' });
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, '/tote-bags es mas ancha que la pantalla').toBeLessThanOrEqual(innerWidth);
});

/**
 * Hallazgo de QA del change `tote-bags-page` (tarea 4.4), ya corregido: con un septimo enlace
 * («Tote bags») la cabecera de **1280px en español** dejaba de caber en una linea: la marca
 * pasaba a dos lineas, «Cuidados y tiempos» y «Tote bags» se partian y «Contacto» quedaba pegado
 * al selector de idioma. Con la marca en 18px y `gap-4.5` (18px) todo cabe, y marca y enlaces son
 * `nowrap`. Desde el change `mobile-responsive-pass` los enlaces van a 12px con `tracking-label`, y
 * la barra solo existe desde `xl`.
 */
for (const lang of ['es', 'en'] as const) {
  test(`the header at 1280px keeps the brand and every link on one line, clear of the language switch (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    // Playwright arranca en ingles: para `es` se cambia el idioma y se espera a que los rotulos cambien.
    if (lang === 'es') {
      await page.getByRole('button', { name: /switch to spanish|cambiar a espa/i }).click();
      await expect(
        page
          .locator('nav')
          .first()
          .getByRole('link', { name: /^cuidados y tiempos$/i }),
      ).toBeVisible();
    }

    const header = await page.evaluate(() => {
      const nav = document.querySelector('nav')!;
      const bar = nav.parentElement!;
      const lines = (el: Element): number =>
        Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
      const brand = bar.querySelector('a span')!;
      const links = Array.from(nav.querySelectorAll('a')).filter(
        (a) => a.getBoundingClientRect().width > 0,
      );
      const last = links[links.length - 1].getBoundingClientRect();
      const firstButton = bar.querySelector('button')!.getBoundingClientRect();
      const fonts = Array.from(new Set(links.map((a) => getComputedStyle(a).fontSize)));
      return {
        fonts,
        brandLines: lines(brand),
        links: links.length,
        wrapped: links.filter((a) => lines(a) > 1).map((a) => a.textContent!.trim()),
        gapToSwitch: Math.round(firstButton.left - last.right),
      };
    });
    expect(header.links, 'no se midieron los seis enlaces').toBe(6);
    expect(header.fonts, 'la barra va a 12px').toEqual(['12px']);
    expect(header.brandLines, 'el nombre de la marca ocupa mas de una linea').toBe(1);
    expect(header.wrapped, 'enlaces partidos en dos lineas').toEqual([]);
    expect(header.gapToSwitch, 'Contacto pegado al selector de idioma').toBeGreaterThanOrEqual(16);
  });
}
