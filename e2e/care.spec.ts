import { expect, test, type Page } from '@playwright/test';

/**
 * Tarea 5.1 del change `care-times-update`: `/cuidados` **medida** en el navegador a 1280, 800,
 * 480 y 390px contra `design.md` («Estructura y espaciado reales del frame»), en los dos
 * idiomas. No hay acceso al frame: la referencia es ese documento.
 *
 * Se mide con `getComputedStyle` y `getBoundingClientRect`, no con la cadena de clases: una
 * clase puede compilar a otra cosa (`max-w-xl` serian 80px con estos tokens).
 *
 * Una fila con `deviation` es una diferencia **conocida y aceptada**: `want` es lo que pide el
 * frame y `got` lo que hay; la fila afirma `got`, de modo que si alguien la arregla, el caso
 * avisa de que la nota ya no hace falta (el patron de `layout.spec.ts`).
 *
 * Los tres puntos de ruptura de la pagina son distintos y se miden por separado: la banda de
 * valores y los consejos cambian en `md:` (768), la tarjeta de linea en `lg:` (1024).
 */

type Get =
  | 'w'
  | 'h'
  | 'count'
  | 'cols' // numero de pistas de la rejilla
  | 'colw' // ancho de la primera pista
  | 'gapTo' // distancia desde el borde inferior de `sel` al superior de `to`
  | 'lineH' // interlineado en px
  | string; // cualquier propiedad CSS computada

interface Check {
  id: string;
  sel: string;
  nth?: number;
  get: Get;
  want: number | string;
  to?: string;
  toNth?: number;
  tol?: number;
  /** `want` es un minimo (>=), no un valor exacto. */
  min?: boolean;
  deviation?: { got: number | string; why: string };
}

const C = (
  id: string,
  sel: string,
  get: Get,
  want: number | string,
  extra: Partial<Check> = {},
): Check => ({ id, sel, get, want, ...extra });

// --- Selectores ---------------------------------------------------------------------------
const PAGE = 'app-health-care > div';
const HERO = `${PAGE} > section`;
const PILL = `${HERO} > app-care-pill`;
const H1 = `${HERO} > h1`;
const LEAD = `${HERO} > p`;
const HL = 'app-care-highlights > section';
const HL_UL = `${HL} > ul`;
const HL_LI = `${HL_UL} > li`;
/** Tarjeta `n` (1..3) y un hijo suyo. */
const L = (n: number, rest = 'article') => `app-craft-line:nth-of-type(${n}) ${rest}`;
const LEFT = (n: number) => L(n, 'article > div > div:nth-child(1)');
const RIGHT = (n: number) => L(n, 'article > div > div:nth-child(2)');
const SHIP = 'app-shipping-section > section';
const SHIP_INNER = `${SHIP} > div`;
const SHIP_HEAD = `${SHIP_INNER} > div:nth-child(1)`;
const SHIP_GRID = `${SHIP_INNER} > div:nth-child(2)`;
const SHIP_CARD = `${SHIP_GRID} > div`;
const SHIP_RETURNS = `${SHIP_INNER} > div:nth-child(3)`;

/** Ancho de contenido de cada medida: ventana menos relleno lateral de la pagina. */
function expected(width: number) {
  const px = width >= 768 ? 40 : 16;
  const content = Math.min(width, 1200) - 2 * px;
  const md = width >= 768;
  const lg = width >= 1024;
  // Banda de valores: borde 1 + relleno 16/32; tres columnas con hueco de 24 desde `lg:`.
  const bandPad = md ? 32 : 16;
  const hlInner = content - 2 - 2 * bandPad;
  // Relleno de las tarjetas de linea, 24/32.
  const hlPad = md ? 32 : 24;
  // Tarjeta de linea: borde 1 de la tarjeta; columnas 4/8 sin hueco desde `lg:`.
  const artInner = content - 2;
  const leftW = lg ? (artInner * 4) / 12 : artInner;
  const rightW = lg ? (artInner * 8) / 12 : artInner;
  const tipsInner = rightW - 2 * hlPad;
  // Seccion oscura: relleno 32/48, contenido de hasta 896px.
  const shipPad = md ? 48 : 32;
  const shipInner = Math.min(content - 2 * shipPad, 896);
  return {
    px,
    content,
    md,
    lg,
    bandPad,
    hlPad,
    hlInner,
    artInner,
    leftW,
    rightW,
    tipsInner,
    shipPad,
    shipInner,
  };
}

function checksFor(width: number): Check[] {
  const e = expected(width);
  const tipW = e.md ? (e.tipsInner - 16) / 2 : e.tipsInner;
  const checks: Check[] = [
    // --- Contenedor y cabecera ---------------------------------------------------------
    C('pagina: ancho (max-w-content)', PAGE, 'w', Math.min(width, 1200)),
    C('pagina: relleno lateral', PAGE, 'paddingLeft', e.px),
    C('pagina: relleno inferior (pb-24)', PAGE, 'paddingBottom', 96),
    C('cabecera: ancho (max-w-3xl = 768)', HERO, 'w', Math.min(768, e.content)),
    C('cabecera: centrada', HERO, 'textAlign', 'center'),
    C('etiqueta cabecera: relleno horizontal', PILL, 'paddingLeft', 14),
    C('etiqueta cabecera: relleno vertical', PILL, 'paddingTop', 6),
    C('etiqueta cabecera: radio (rounded-chip)', PILL, 'borderTopLeftRadius', 12),
    C('etiqueta cabecera: tamano', PILL, 'fontSize', 12),
    C('etiqueta cabecera: peso', PILL, 'fontWeight', 700),
    C('etiqueta cabecera: tracking (0,1em)', PILL, 'letterSpacing', 1.2),
    C('etiqueta cabecera: borde', PILL, 'borderTopWidth', 1),
    C('etiqueta -> h1: 16px (mb-4)', PILL, 'gapTo', 16, { to: H1 }),
    C('h1: tamano', H1, 'fontSize', e.md ? 48 : 32, {
      ...(e.md
        ? {}
        : {
            deviation: {
              got: 32,
              why: 'el frame pone 30px en movil; no hay escalon entre 28 y 32',
            },
          }),
    }),
    C('h1: peso (font-extrabold)', H1, 'fontWeight', 800),
    C('h1 -> entradilla: 20px (mb-5)', H1, 'gapTo', 20, { to: LEAD }),
    C('entradilla: tamano', LEAD, 'fontSize', e.md ? 18 : 16),
    C('nota de plazos: 14px y 16px bajo la entradilla (mt-sm)', `${HERO} > p + p`, 'fontSize', 14),
    C('nota de plazos: hueco bajo la entradilla', LEAD, 'gapTo', 16, { to: `${HERO} > p + p` }),
    C('entradilla: ancho = el de la cabecera', LEAD, 'w', Math.min(768, e.content)),
    C('entradilla: interlineado mayor que el cuerpo', LEAD, 'lineH', e.md ? 28 : 24, { min: true }),

    // --- Separaciones verticales entre bloques ------------------------------------------
    C('cabecera -> banda', HERO, 'gapTo', e.md ? 80 : 64, { to: HL }),
    C('banda -> primera linea', HL, 'gapTo', 64, { to: L(1) }),
    C('linea 1 -> linea 2', L(1), 'gapTo', e.md ? 64 : 24, { to: L(2) }),
    C('linea 2 -> linea 3', L(2), 'gapTo', e.md ? 64 : 24, { to: L(3) }),
    C('ultima linea -> envio', L(3), 'gapTo', 80, { to: SHIP }),
    C('envio -> fondo de la pagina (pb-24)', SHIP, 'gapTo', 96, { to: `${PAGE}::end` }),

    // --- Banda de tres valores ----------------------------------------------------------
    C('banda: ancho', HL, 'w', e.content),
    C('banda: radio (rounded-lg)', HL, 'borderTopLeftRadius', 8),
    C('banda: relleno', HL, 'paddingLeft', e.bandPad),
    C('banda: columnas (tres desde lg:, una por debajo)', HL_UL, 'cols', e.lg ? 3 : 1),
    C('banda: hueco', HL_UL, 'columnGap', 24),
    C('banda: ancho de columna', HL_UL, 'colw', e.lg ? (e.hlInner - 48) / 3 : e.hlInner, {
      tol: 0.05,
    }),
    C('banda: tres elementos', HL_LI, 'count', 3),
    C('banda: caja de icono, ancho', `${HL_LI} > span`, 'w', 48),
    C('banda: caja de icono, alto', `${HL_LI} > span`, 'h', 48),
    C('banda: caja de icono, radio (rounded)', `${HL_LI} > span`, 'borderTopLeftRadius', 4),
    C('banda: icono 24px', `${HL_LI} > span svg`, 'w', 24),
    C('banda: hueco caja-texto (gap-sm)', HL_LI, 'columnGap', 16),
    C('banda: titulo, tamano', `${HL_LI} p`, 'fontSize', 14),
    C('banda: titulo, peso', `${HL_LI} p`, 'fontWeight', 700),
    C('banda: titulo -> texto: 2px (mb-0.5)', `${HL_LI} p`, 'gapTo', 2, {
      to: `${HL_LI} p`,
      toNth: 1,
    }),
    C('banda: texto, tamano', `${HL_LI} p`, 'fontSize', e.md ? 14 : 12, { nth: 1 }),
    C('banda: texto, interlineado mayor que el cuerpo', `${HL_LI} p`, 'lineH', e.md ? 14.1 : 12.1, {
      nth: 1,
      min: true,
    }),
    C('banda: un solo h2 (sr-only)', `${HL} h2`, 'count', 1),
    C('banda: el h2 no se ve', `${HL} h2`, 'w', 1),
  ];

  // --- Tarjetas de linea (las tres) ---------------------------------------------------------
  for (const n of [1, 2, 3]) {
    const t = (what: string) => `linea ${n}: ${what}`;
    checks.push(
      C(t('tarjeta: ancho'), L(n), 'w', e.content),
      C(t('tarjeta: radio (rounded-lg)'), L(n), 'borderTopLeftRadius', 8),
      C(t('izquierda: ancho'), LEFT(n), 'w', e.leftW, { tol: 0.05 }),
      C(t('derecha: ancho'), RIGHT(n), 'w', e.rightW, { tol: 0.05 }),
      C(t('izquierda: relleno'), LEFT(n), 'paddingLeft', e.hlPad),
      C(t('derecha: relleno'), RIGHT(n), 'paddingLeft', e.hlPad),
      C(t('filete a la derecha solo desde lg:'), LEFT(n), 'borderRightWidth', e.lg ? 1 : 0),
      C(t('filete abajo solo por debajo de lg:'), LEFT(n), 'borderBottomWidth', e.lg ? 0 : 1),
      C(t('consejos: cuatro'), L(n, 'article li'), 'count', 4),
      C(t('consejos: columnas (dos desde md:)'), L(n, 'article ul'), 'cols', e.md ? 2 : 1),
      C(t('consejos: ancho de columna'), L(n, 'article li'), 'w', tipW, { tol: 0.05 }),
      C(t('consejos: hueco'), L(n, 'article ul'), 'rowGap', 16),
      C(t('consejo: relleno (p-3.5)'), L(n, 'article li'), 'paddingLeft', 14),
      C(t('consejo: radio (rounded)'), L(n, 'article li'), 'borderTopLeftRadius', 4),
      C(t('consejo: hueco icono-texto'), L(n, 'article li'), 'columnGap', 12),
      C(t('consejo: icono 18px'), L(n, 'article li svg'), 'w', 18),
      C(t('consejo: icono mt-0.5'), L(n, 'article li app-care-icon'), 'marginTop', 2),
      C(t('consejo: titulo, tamano'), L(n, 'article li strong'), 'fontSize', 14),
      C(t('consejo: titulo, peso'), L(n, 'article li strong'), 'fontWeight', 700),
      C(t('consejo: titulo -> texto 2px'), L(n, 'article li strong'), 'gapTo', 2, {
        to: L(n, 'article li p'),
      }),
      C(t('consejo: texto, tamano'), L(n, 'article li p'), 'fontSize', 12),
      C(
        t('consejo: texto, interlineado 19,5 (leading-relaxed)'),
        L(n, 'article li p'),
        'lineH',
        19.5,
      ),
      C(t('insignia: relleno horizontal'), L(n, 'app-care-pill'), 'paddingLeft', 12),
      C(t('insignia: relleno vertical'), L(n, 'app-care-pill'), 'paddingTop', 4),
      C(t('insignia: radio'), L(n, 'app-care-pill'), 'borderTopLeftRadius', 12),
      C(t('insignia: tracking (0,05em)'), L(n, 'app-care-pill'), 'letterSpacing', 0.6),
      C(t('insignia -> h2: 12px'), L(n, 'app-care-pill'), 'gapTo', 12, { to: L(n, 'h2') }),
      C(t('h2: tamano'), L(n, 'h2'), 'fontSize', 24),
      C(t('h2: peso'), L(n, 'h2'), 'fontWeight', 700),
      C(t('h2 -> subtitulo: 4px'), L(n, 'h2'), 'gapTo', 4, { to: L(n, 'h2 + p') }),
      C(t('subtitulo -> descripcion: 12px'), L(n, 'h2 + p'), 'gapTo', 12, {
        to: L(n, 'h2 + p + p'),
      }),
      C(
        t('subtitulo: interlineado 16 (leading-4, el text-xs del frame)'),
        L(n, 'h2 + p'),
        'lineH',
        16,
      ),
      C(t('descripcion: interlineado 22,75 (leading-relaxed)'), L(n, 'h2 + p + p'), 'lineH', 22.75),
      C(
        t('caja de tiempo: relleno'),
        L(n, 'article > div > div:nth-child(1) > div:nth-child(2)'),
        'paddingLeft',
        16,
      ),
      C(
        t('caja de tiempo: radio (rounded)'),
        L(n, 'article > div > div:nth-child(1) > div:nth-child(2)'),
        'borderTopLeftRadius',
        4,
      ),
      C(t('descripcion -> caja de tiempo: 24px como minimo'), L(n, 'h2 + p + p'), 'gapTo', 24, {
        to: L(n, 'article > div > div:nth-child(1) > div:nth-child(2)'),
        min: true,
      }),
      C(t('cifra: tamano'), L(n, '.items-baseline > span'), 'fontSize', 32, {
        deviation: { got: 32, why: 'el frame pone 30px; no hay token entre 28 y 48 (D-3, escala)' },
      }),
      C(t('cifra: peso'), L(n, '.items-baseline > span'), 'fontWeight', 800),
      C(t('cifra: sin tracking'), L(n, '.items-baseline > span'), 'letterSpacing', 'normal'),
      C(t('unidad: tamano'), L(n, '.items-baseline > span'), 'fontSize', 14, { nth: 1 }),
      C(t('unidad: peso'), L(n, '.items-baseline > span'), 'fontWeight', 700, { nth: 1 }),
      C(t('cifra-unidad: hueco 8px'), L(n, '.items-baseline'), 'columnGap', 8),
      C(t('cuidados h3: tamano'), L(n, 'h3'), 'fontSize', 18, {
        ...(e.md
          ? {
              deviation: {
                got: 18,
                why: 'el frame pone 20px desde md:; no hay token de 20 (D-3, escala)',
              },
            }
          : {}),
      }),
      C(t('cuidados h3: peso'), L(n, 'h3'), 'fontWeight', 700),
      C(t('cuidados h3 -> consejos: 16px'), L(n, 'h3'), 'gapTo', 16, { to: L(n, 'article ul') }),
      C(
        t('consejo final: margen superior'),
        L(n, 'article > div > div:nth-child(2) > p'),
        'marginTop',
        16,
      ),
      C(
        t('consejo final: relleno superior'),
        L(n, 'article > div > div:nth-child(2) > p'),
        'paddingTop',
        12,
      ),
      C(t('consejo final: tamano'), L(n, 'article > div > div:nth-child(2) > p'), 'fontSize', 12),
    );
    // Caja de tiempo pegada al fondo: su borde inferior coincide con el de la columna menos
    // el relleno (justify-between). Solo tiene sentido si la columna se estira (lg:).
    // La nota «hasta 7 dias» es del tercero y de ningun otro.
    checks.push(
      C(
        t(n === 3 ? 'caja de tiempo con nota (4 hijos)' : 'caja de tiempo sin nota (3 hijos)'),
        L(n, 'article > div > div:nth-child(1) > div:nth-child(2) > *'),
        'count',
        n === 3 ? 4 : 3,
      ),
    );
  }
  checks.push(
    C('linea 3: nota, margen superior 2px (mt-0.5)', L(3, '.items-baseline + div'), 'marginTop', 2),
    C('linea 3: nota, tamano', L(3, '.items-baseline + div'), 'fontSize', 12),
    C('linea 3: nota, peso (font-medium)', L(3, '.items-baseline + div'), 'fontWeight', 500),
  );

  // --- Seccion oscura -----------------------------------------------------------------------
  checks.push(
    C('envio: ancho', SHIP, 'w', e.content),
    C('envio: radio (rounded-2xl = 16)', SHIP, 'borderTopLeftRadius', 16),
    C('envio: relleno (32 -> 48 en md:)', SHIP, 'paddingLeft', e.shipPad),
    C('envio: contenido (max-w-4xl = 896)', SHIP_INNER, 'w', e.shipInner),
    C('envio: cabecera -> tarjetas 32px', SHIP_HEAD, 'gapTo', 32, { to: SHIP_GRID }),
    C('envio: etiqueta -> h2 12px', `${SHIP_HEAD} > app-care-pill`, 'gapTo', 12, {
      to: `${SHIP_HEAD} h2`,
    }),
    C('envio: h2 tamano', `${SHIP_HEAD} h2`, 'fontSize', e.md ? 32 : 24, {
      ...(e.md
        ? {
            deviation: {
              got: 32,
              why: 'el frame pone 30px desde md:; no hay token de 30 (D-3, escala)',
            },
          }
        : {}),
    }),
    C('envio: h2 peso', `${SHIP_HEAD} h2`, 'fontWeight', 800),
    C('envio: h2 -> entradilla 8px', `${SHIP_HEAD} h2`, 'gapTo', 8, { to: `${SHIP_HEAD} > p` }),
    C(
      'envio: entradilla (max-w-lead-lg = 576)',
      `${SHIP_HEAD} > p`,
      'w',
      Math.min(576, e.shipInner),
    ),
    C('envio: tarjetas, columnas (dos desde md:)', SHIP_GRID, 'cols', e.md ? 2 : 1),
    C('envio: tarjetas, hueco', SHIP_GRID, 'columnGap', 24),
    C('envio: tarjeta, ancho', SHIP_CARD, 'w', e.md ? (e.shipInner - 24) / 2 : e.shipInner, {
      tol: 0.05,
    }),
    C('envio: tarjeta, relleno', SHIP_CARD, 'paddingLeft', 24),
    C('envio: tarjeta, radio (rounded-lg)', SHIP_CARD, 'borderTopLeftRadius', 8),
    C('envio: tarjeta, borde', SHIP_CARD, 'borderTopWidth', 1),
    C('envio: titulos h3 (2 + la fila)', `${SHIP} h3`, 'count', 3),
    C('envio: etiqueta de tarjeta, tamano', `${SHIP_CARD} h3`, 'fontSize', 12),
    C('envio: etiqueta de tarjeta, peso', `${SHIP_CARD} h3`, 'fontWeight', 700),
    C('envio: etiqueta de tarjeta, tracking (0,1em)', `${SHIP_CARD} h3`, 'letterSpacing', 1.2),
    C('envio: cifra, tamano', `${SHIP_CARD} p`, 'fontSize', 32, {
      deviation: {
        got: 32,
        why: 'el frame pone 30 -> 36px; 32 fijo, 36 no tiene token (D-3, escala)',
      },
    }),
    C('envio: cifra, peso', `${SHIP_CARD} p`, 'fontWeight', 800),
    C('envio: tarjeta 1, cifra -> tarifa 4px', `${SHIP_CARD} p`, 'gapTo', 4, {
      to: `${SHIP_CARD} p`,
      toNth: 1,
    }),
    C('envio: tarifa, peso', `${SHIP_CARD} p`, 'fontWeight', 700, { nth: 1 }),
    C('envio: tarifa -> texto 12px', `${SHIP_CARD} p`, 'gapTo', 12, {
      nth: 1,
      to: `${SHIP_CARD} p`,
      toNth: 2,
    }),
    C('envio: texto, interlineado 19,5', `${SHIP_CARD} p`, 'lineH', 19.5, { nth: 2 }),
    C('envio: texto -> pie 16px', `${SHIP_CARD} p`, 'gapTo', 16, {
      nth: 2,
      to: `${SHIP_CARD} p`,
      toNth: 3,
    }),
    C('envio: pie, relleno superior 12px', `${SHIP_CARD} p`, 'paddingTop', 12, { nth: 3 }),
    C('envio: pie, tamano', `${SHIP_CARD} p`, 'fontSize', 12, {
      nth: 3,
      deviation: {
        got: 12,
        why: 'el frame pone text-[11px]; no hay token de 11 y no se escribe entre corchetes',
      },
    }),
    C('envio: pie, interlineado mayor que el cuerpo', `${SHIP_CARD} p`, 'lineH', 12.1, {
      nth: 3,
      min: true,
    }),
    C('envio: devoluciones, margen superior 24px', SHIP_GRID, 'gapTo', 24, { to: SHIP_RETURNS }),
    C('envio: devoluciones, relleno', SHIP_RETURNS, 'paddingLeft', 20),
    C('envio: devoluciones, radio', SHIP_RETURNS, 'borderTopLeftRadius', 8),
    C(
      'envio: devoluciones, direccion (fila desde sm:)',
      SHIP_RETURNS,
      'flexDirection',
      width >= 640 ? 'row' : 'column',
    ),
    C('envio: devoluciones, hueco', SHIP_RETURNS, 'columnGap', 16),
    C('envio: devoluciones, caja de icono ancho', `${SHIP_RETURNS} > span`, 'w', 40),
    C('envio: devoluciones, caja de icono alto', `${SHIP_RETURNS} > span`, 'h', 40),
    C(
      'envio: devoluciones, caja de icono radio',
      `${SHIP_RETURNS} > span`,
      'borderTopLeftRadius',
      4,
    ),
    C('envio: devoluciones, icono 20px', `${SHIP_RETURNS} svg`, 'w', 20),
    C('envio: devoluciones, h3 tamano', `${SHIP_RETURNS} h3`, 'fontSize', 12),
    C('envio: devoluciones, h3 -> texto 2px', `${SHIP_RETURNS} h3`, 'gapTo', 2, {
      to: `${SHIP_RETURNS} p`,
    }),
    C(
      'envio: devoluciones, texto, interlineado mayor que el cuerpo',
      `${SHIP_RETURNS} p`,
      'lineH',
      12.1,
      { min: true },
    ),
    C(
      'envio: un solo control en la pagina (el enlace a la politica)',
      `${PAGE} :is(button, a, [role=dialog], [role=button])`,
      'count',
      1,
    ),
    C('envio: devoluciones, enlace de 44px de alto como minimo', `${SHIP_RETURNS} a`, 'h', 44, {
      min: true,
    }),
  );
  return checks;
}

interface Result {
  id: string;
  sel: string;
  actual: number | string | null;
}

/** Evalua la tabla dentro del navegador. */
async function run(page: Page, checks: Check[]): Promise<Result[]> {
  return page.evaluate((list) => {
    const num = (v: string): number | string => {
      const n = parseFloat(v);
      return /^-?[\d.]+(px)?$/.test(v) ? n : v;
    };
    return list.map((c) => {
      const all = Array.from(document.querySelectorAll(c.sel));
      const el = all[c.nth ?? 0] as HTMLElement | undefined;
      let actual: number | string | null = null;
      if (c.get === 'count') {
        actual = all.length;
      } else if (el) {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (c.get === 'w') actual = r.width;
        else if (c.get === 'h') actual = r.height;
        else if (c.get === 'cols') {
          actual = s.gridTemplateColumns.split(' ').filter((t) => t && t !== 'none').length;
        } else if (c.get === 'colw') actual = parseFloat(s.gridTemplateColumns.split(' ')[0]);
        else if (c.get === 'lineH') actual = parseFloat(s.lineHeight);
        else if (c.get === 'gapTo') {
          if (c.to!.endsWith('::end')) {
            const host = document.querySelector(c.to!.replace('::end', '')) as HTMLElement;
            const hr = host.getBoundingClientRect();
            actual = hr.bottom - r.bottom;
          } else {
            const target = document.querySelectorAll(c.to!)[c.toNth ?? 0];
            actual = target ? target.getBoundingClientRect().top - r.bottom : null;
          }
        } else actual = num((s as unknown as Record<string, string>)[c.get]);
      }
      if (typeof actual === 'number') actual = Math.round(actual * 100) / 100;
      return { id: c.id, sel: c.sel, actual };
    });
  }, checks);
}

/** Todo lo que no cuadra con la tabla del ancho `width`; vacio si la pagina es la del diseno. */
async function mismatches(page: Page, width: number): Promise<string[]> {
  const checks = checksFor(width);
  const results = await run(page, checks);
  const bad: string[] = [];
  results.forEach((r, i) => {
    const c = checks[i];
    const want = c.deviation ? c.deviation.got : c.want;
    const ok =
      typeof want === 'number' && typeof r.actual === 'number'
        ? c.min
          ? r.actual >= want
          : Math.abs(r.actual - want) <= (c.tol ?? 0.5)
        : r.actual === want;
    if (!ok) {
      bad.push(
        `${c.id}: se esperaba ${c.min ? '>=' : ''}${want}${c.deviation ? ` (desviacion aceptada: ${c.deviation.why})` : ''}, hay ${r.actual}  [${c.sel}]`,
      );
    }
  });
  return bad;
}

/**
 * Ningun texto de 12px que ocupe mas de una linea con el interlineado del token
 * (`text-label-sm` trae `line-height: 1`): se pisaria. Una etiqueta de **una** linea con
 * interlineado 1 no se pisa y se mide aparte (el subtitulo de cada linea, abajo).
 */
async function squashedParagraphs(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll('app-health-care :is(p, strong, h3, span, div)')) {
      if (
        Array.from(el.childNodes).every(
          (n) => n.nodeType !== Node.TEXT_NODE || !n.textContent!.trim(),
        )
      )
        continue;
      const s = getComputedStyle(el);
      const size = parseFloat(s.fontSize);
      const lh = parseFloat(s.lineHeight);
      const height = el.getBoundingClientRect().height;
      if (size <= 12 && !(lh > size) && height > size * 1.5) {
        out.push(
          `${size}px con interlineado ${s.lineHeight} en ${Math.round(height)}px de alto: «${(el.textContent ?? '').trim().slice(0, 40)}»`,
        );
      }
    }
    return out;
  });
}

async function overflow(page: Page): Promise<{ scroll: number; client: number }> {
  return page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
}

for (const lang of ['es', 'en'] as const) {
  test.describe(`/cuidados medida contra design.md (${lang})`, () => {
    test.use({ locale: lang === 'es' ? 'es-ES' : 'en-US' });

    for (const width of [1280, 800, 480, 390]) {
      test(`${width}px: cada medida de design.md se cumple`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/cuidados', { waitUntil: 'networkidle' });
        expect(
          await page.evaluate(() => document.documentElement.lang),
          'idioma del documento',
        ).toBe(lang);

        const checks = checksFor(width);
        // Un recorrido que no mide nada pasaria en verde.
        expect(checks.length).toBeGreaterThan(150);
        expect(await mismatches(page, width)).toEqual([]);

        // Sin barra de desplazamiento horizontal, en ningun ancho.
        const o = await overflow(page);
        expect(
          o.scroll,
          `desbordamiento horizontal: ${o.scroll} > ${o.client}`,
        ).toBeLessThanOrEqual(o.client);
      });

      test(`${width}px: ningun texto de 12px se pisa (riesgo 2)`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/cuidados', { waitUntil: 'networkidle' });
        expect(
          await squashedParagraphs(page),
          'textos de varias lineas con interlineado del token',
        ).toEqual([]);
      });
    }
  });
}

for (const lang of ['es', 'en'] as const) {
  test.describe(`/cuidados a 320px (${lang})`, () => {
    test.use({ locale: lang === 'es' ? 'es-ES' : 'en-US' });

    test('sin textos pisados y sin desbordamiento horizontal', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 900 });
      await page.goto('/cuidados', { waitUntil: 'networkidle' });
      expect(await squashedParagraphs(page), 'textos de varias lineas pisados').toEqual([]);
      const o = await overflow(page);
      expect(o.scroll).toBeLessThanOrEqual(o.client);
    });
  });
}

test.describe('/cuidados: la medicion muerde', () => {
  test.use({ locale: 'es-ES' });

  test('una banda de valores en tres columnas a 800px se detecta', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto('/cuidados', { waitUntil: 'networkidle' });
    expect(await mismatches(page, 800)).toEqual([]);

    // La regresion que se vigila: volver a `md:grid-cols-3` deja 127px de texto por columna.
    await page.addStyleTag({
      content: 'app-care-highlights ul { grid-template-columns: repeat(3, 1fr) !important; }',
    });
    const bad = await mismatches(page, 800);
    expect(bad.some((m) => m.startsWith('banda: columnas'))).toBe(true);
  });

  test('la tarjeta de linea partida en dos columnas a 800px se detecta (lg: -> md:)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto('/cuidados', { waitUntil: 'networkidle' });
    await page.addStyleTag({
      content:
        'app-craft-line article > div { grid-template-columns: repeat(12, minmax(0, 1fr)) !important; }' +
        'app-craft-line article > div > div:nth-child(1) { grid-column: span 4 / span 4 !important; }' +
        'app-craft-line article > div > div:nth-child(2) { grid-column: span 8 / span 8 !important; }',
    });
    const bad = await mismatches(page, 800);
    expect(bad.some((m) => m.includes('izquierda: ancho'))).toBe(true);
  });

  test('un parrafo de 12px con interlineado 1 se detecta', async ({ page }) => {
    await page.goto('/cuidados', { waitUntil: 'networkidle' });
    expect(await squashedParagraphs(page)).toEqual([]);
    await page.addStyleTag({ content: 'app-craft-line li p { line-height: 1 !important; }' });
    expect((await squashedParagraphs(page)).length).toBeGreaterThan(0);
  });

  test('un desbordamiento horizontal a 390px se detecta', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/cuidados', { waitUntil: 'networkidle' });
    const before = await overflow(page);
    expect(before.scroll).toBeLessThanOrEqual(before.client);
    await page.addStyleTag({ content: 'app-health-care > div { min-width: 600px; }' });
    const after = await overflow(page);
    expect(after.scroll).toBeGreaterThan(after.client);
  });
});

test('/cuidados titles the document after its section, in both languages', async ({ page }) => {
  await page.goto('/cuidados', { waitUntil: 'networkidle' });
  await expect(page).toHaveTitle(/^(Cuidados y tiempos de joyas de resina|Care & times for resin jewellery) \| Sublime Craft Art$/);
});
