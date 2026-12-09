import { expect, Page, test } from '@playwright/test';

/**
 * Pruebas de navegador de `/contacto`: lo que Karma no puede ver. La principal es el envio
 * con la tecla Intro: un `KeyboardEvent` sintetico no es de confianza y el navegador no
 * dispara con el el envio implicito del formulario, asi que solo una pulsacion real prueba
 * que Intro en un campo de una sola linea llega a abrir WhatsApp.
 *
 * Playwright navega con `Accept-Language: en-US`, asi que la pagina sale en ingles: por eso
 * se localiza por `id` y no por el rotulo.
 */

const VALID = {
  name: 'Ana Pérez',
  email: 'ana@example.com',
  phone: '+34 612 345 678',
  message: 'Quiero un colgante & dos pendientes #1\nGracias, ¿cuánto tarda?',
};

/** Rellena el formulario con datos validos, sin enviar. */
async function fillValid(page: Page): Promise<string> {
  await page.locator('#contact-name').fill(VALID.name);
  await page.locator('#contact-email').fill(VALID.email);
  await page.locator('#contact-phone').fill(VALID.phone);
  await page.locator('#contact-subject').selectOption('custom');
  await page.locator('#contact-message').fill(VALID.message);
  return (await page.locator('#contact-subject option:checked').textContent())!.trim();
}

/** `wa.me` no se visita de verdad: se responde con una pagina vacia y se anota la URL. */
async function stubWhatsApp(page: Page): Promise<string[]> {
  const requested: string[] = [];
  await page.context().route('https://wa.me/**', (route) => {
    requested.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'text/html', body: '<p>wa.me</p>' });
  });
  return requested;
}

async function openContact(page: Page): Promise<void> {
  await page.goto('/contacto', { waitUntil: 'networkidle' });
}

test('the privacy link under the data line is a 44px target and opens the privacy policy', async ({
  page,
}) => {
  await page.goto('/contacto', { waitUntil: 'networkidle' });

  const link = page.locator('[aria-live="polite"] a[href="/politica-de-privacidad"]');
  await expect(link).toBeVisible();
  expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

  await link.click();
  await expect(page).toHaveURL(/\/politica-de-privacidad$/);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText(/privacy policy/i);
});

test('Enter in a single-line field opens WhatsApp with the five data', async ({
  page,
  context,
}) => {
  const requested = await stubWhatsApp(page);
  await openContact(page);
  const subjectLabel = await fillValid(page);

  const popupOpened = context.waitForEvent('page');
  await page.locator('#contact-phone').press('Enter');
  const popup = await popupOpened;
  await popup.waitForURL(/^https:\/\/wa\.me\//);

  const url = new URL(popup.url());
  const text = url.searchParams.get('text') ?? '';
  expect(url.pathname, 'el numero no sale de la configuracion').toMatch(/^\/\d{9,15}$/);
  expect(text).toContain(VALID.name);
  expect(text).toContain(VALID.email);
  expect(text).toContain(VALID.phone);
  expect(text).toContain(subjectLabel);
  // El `&`, la `#`, el acento y el salto de linea sobreviven al viaje por la URL.
  expect(text).toContain(VALID.message);
  expect(requested, 'la ventana abierta no pidio la URL de WhatsApp').toHaveLength(1);
  // No se vacia el formulario y aparece el enlace de reserva.
  await expect(page.locator('#contact-name')).toHaveValue(VALID.name);
  await expect(page.locator('[aria-live="polite"] a[href^="https://wa.me"]')).toHaveAttribute(
    'href',
    popup.url(),
  );
});

test('Enter with the phone empty opens nothing and leaves the focus on the phone', async ({
  page,
  context,
}) => {
  const requested = await stubWhatsApp(page);
  await openContact(page);
  await fillValid(page);
  await page.locator('#contact-phone').fill('');

  await page.locator('#contact-name').press('Enter');

  await expect(page.locator('#contact-phone')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#contact-phone')).toBeFocused();
  // Se deja pasar un margen para que una ventana, si se fuera a abrir, llegara a abrirse.
  await page.waitForTimeout(500);
  expect(context.pages(), 'se abrio una ventana con el formulario invalido').toHaveLength(1);
  expect(requested).toHaveLength(0);
});

/** Describe el elemento enfocado: su `id`, o su destino si es un enlace, y si dibuja foco. */
async function stop(page: Page): Promise<{ what: string; ring: boolean }> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return { what: '(ninguno)', ring: false };
    const style = getComputedStyle(el);
    const target =
      el.id ||
      (el instanceof HTMLAnchorElement
        ? `a[${el.getAttribute('href')?.replace(/\?.*/, '')}]`
        : `${el.tagName.toLowerCase()}[${el.getAttribute('type') ?? ''}]`);
    return {
      what: target,
      ring: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0,
    };
  });
}

/** Pulsa Tab `count` veces y devuelve cada parada. */
async function tabThrough(page: Page, count: number) {
  const stops: { what: string; ring: boolean }[] = [];
  for (let i = 0; i < count; i++) {
    await page.keyboard.press('Tab');
    stops.push(await stop(page));
  }
  return stops;
}

test.describe('keyboard', () => {
  test('Tab visits every field, the button and the direct links, in visual order, with a focus ring', async ({
    page,
  }) => {
    await openContact(page);
    // Un clic en el titulo (no enfocable) fija el punto de partida: el siguiente Tab cae en
    // el primer control tras el, que es el nombre.
    await page.locator('h1').click();

    const stops = await tabThrough(page, 9);
    console.log('Orden de foco en /contacto:\n  ' + stops.map((s) => s.what).join('\n  '));

    expect(stops.map((s) => s.what)).toEqual([
      'contact-name',
      'contact-email',
      'contact-phone',
      'contact-subject',
      'contact-message',
      'button[submit]',
      'a[/politica-de-privacidad]',
      expect.stringMatching(/^a\[https:\/\/wa\.me\/\d+\]$/),
      expect.stringMatching(/^a\[mailto:.+\]$/),
    ] as string[]);
    for (const s of stops) expect(s.ring, `${s.what} no dibuja foco`).toBe(true);
  });

  test('after sending, the reopen link of the panel is reachable with Tab', async ({ page }) => {
    await stubWhatsApp(page);
    await openContact(page);
    await fillValid(page);

    await page.locator('#contact-phone').press('Enter');
    await expect(page.locator('[aria-live="polite"] a[href^="https://wa.me"]')).toBeVisible();

    // El foco sigue en el telefono: de ahi, asunto, mensaje, boton y el enlace del panel.
    const stops = await tabThrough(page, 5);
    console.log('Orden tras enviar:\n  ' + stops.map((s) => s.what).join('\n  '));

    expect(stops.map((s) => s.what)).toEqual([
      'contact-subject',
      'contact-message',
      'button[submit]',
      'a[/politica-de-privacidad]',
      expect.stringMatching(/^a\[https:\/\/wa\.me\/\d+\]$/),
    ] as string[]);
    const reopen = await page.evaluate(
      () => document.activeElement?.closest('[aria-live="polite"]') !== null,
    );
    expect(reopen, 'el cuarto Tab no cae dentro del panel').toBe(true);
    expect(stops[4].ring).toBe(true);
  });
});

/**
 * Contraste calculado con la formula de la SC 1.4.3 sobre los colores **computados** en el
 * navegador, no estimados. Cada par se mide contra los dos lienzos posibles: hoy el fondo
 * del `<body>` apunta a una variable de tema que Tailwind v4 no emite, asi que la pagina sale
 * blanca por accidente; marfil (`#f8faf0`) es lo que dice CLAUDE.md. Esta medida vale para
 * los dos.
 *
 * OJO: no escribas aqui, ni en ningun fichero que Tailwind escanee (incluido `e2e/`), el
 * nombre literal de esa variable. Nombrarla basta para que Tailwind la emita y el lienzo
 * pase de blanco a marfil sin que nadie lo haya decidido: hizo que el `<body>` saliera
 * transparente en una pasada y marfil en otra con el mismo codigo.
 */
type Row = {
  state: string;
  what: string;
  kind: 'text' | 'control' | 'focus';
  needs: number;
  white: number;
  ivory: number;
  worst: number;
  note?: string;
};

async function measureContrast(page: Page, state: string, focusOnly = false): Promise<Row[]> {
  // Los bordes y el boton tienen `transition-colors duration-300`: se mide con el color ya asentado.
  await page.waitForTimeout(500);
  return page.evaluate(
    ([stateName, onlyFocus]) => {
      const canvasEl = document.createElement('canvas');
      canvasEl.width = canvasEl.height = 1;
      const ctx = canvasEl.getContext('2d', { willReadFrequently: true })!;
      type RGBA = [number, number, number, number];
      const parse = (css: string): RGBA => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#000';
        ctx.fillStyle = css;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2], d[3] / 255];
      };
      const over = (fg: RGBA, bg: RGBA): RGBA => {
        const a = fg[3] + bg[3] * (1 - fg[3]);
        if (a === 0) return [0, 0, 0, 0];
        return [0, 1, 2]
          .map((i) => (fg[i] * fg[3] + bg[i] * bg[3] * (1 - fg[3])) / a)
          .concat(a) as RGBA;
      };
      const lum = ([r, g, b]: RGBA) => {
        const f = (c: number) => {
          const s = c / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const ratio = (a: RGBA, b: RGBA) => {
        const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
        return (hi + 0.05) / (lo + 0.05);
      };
      const WHITE: RGBA = [255, 255, 255, 1];
      const IVORY: RGBA = [248, 250, 240, 1];

      /** Fondo efectivo de un elemento sobre un lienzo: sus ancestros opacos, y el lienzo debajo. */
      const backdrop = (el: Element, canvas: RGBA): { color: RGBA; flagged: string } => {
        const layers: RGBA[] = [];
        let flagged = '';
        for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
          const s = getComputedStyle(n);
          if (n === document.body) break;
          if (s.backgroundImage !== 'none') flagged = 'fondo con imagen o degradado';
          if (parseFloat(s.opacity) < 1) flagged = `opacity ${s.opacity}`;
          const c = parse(s.backgroundColor);
          if (c[3] > 0) layers.push(c);
          if (c[3] === 1) break;
        }
        let color = canvas;
        for (const layer of layers.reverse()) color = over(layer, color);
        return { color, flagged };
      };

      const rows: Row[] = [];
      const label = (el: Element, extra = '') => {
        const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 36);
        const id = el.id ? `#${el.id}` : '';
        return `${el.tagName.toLowerCase()}${id} «${text}»${extra}`;
      };
      const push = (
        kind: Row['kind'],
        what: string,
        needs: number,
        fg: (canvas: RGBA) => RGBA,
        bgOf: (canvas: RGBA) => RGBA,
        note = '',
      ) => {
        const white = ratio(over(fg(WHITE), bgOf(WHITE)), bgOf(WHITE));
        const ivory = ratio(over(fg(IVORY), bgOf(IVORY)), bgOf(IVORY));
        rows.push({
          state: stateName,
          what,
          kind,
          needs,
          white,
          ivory,
          worst: Math.min(white, ivory),
          note: note || undefined,
        });
      };

      const root = document.querySelector('app-contact')!;
      if (onlyFocus) {
        const active = document.activeElement as HTMLElement;
        const s = getComputedStyle(active);
        const ring = parse(s.outlineColor);
        push(
          'focus',
          `anillo de foco de ${active.id ? '#' + active.id : active.tagName.toLowerCase()} (${s.outlineStyle} ${s.outlineWidth}, offset ${s.outlineOffset})`,
          3,
          () => ring,
          (canvas) => backdrop(active.parentElement!, canvas).color,
        );
        return rows;
      }
      const seen = new Set<string>();
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent?.trim() ?? '';
        const el = node.parentElement;
        if (!text || !el || el.closest('.sr-only, option, script, style')) continue;
        if (text === '→') continue; // flecha decorativa, aria-hidden
        const s = getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden') continue;
        const key = label(el);
        if (seen.has(key)) continue;
        seen.add(key);
        const size = parseFloat(s.fontSize);
        const bold = parseInt(s.fontWeight, 10) >= 700;
        const large = size >= 24 || (size >= 18.66 && bold);
        const fgCss = s.color;
        const flagged = backdrop(el, WHITE).flagged;
        push(
          'text',
          label(el, ` ${size}px/${s.fontWeight}`),
          large ? 3 : 4.5,
          () => parse(fgCss),
          (canvas) => backdrop(el, canvas).color,
          flagged,
        );
      }

      // Marcadores (::placeholder) de los campos vacios: el color no es el del campo.
      for (const field of root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        'input[placeholder]:not([placeholder=""]), textarea[placeholder]:not([placeholder=""])',
      )) {
        if (field.value) continue;
        const fgCss = getComputedStyle(field, '::placeholder').color;
        push(
          'text',
          `placeholder de #${field.id} «${field.placeholder}»`,
          4.5,
          () => parse(fgCss),
          (canvas) => backdrop(field, canvas).color,
        );
      }
      // El `<select>` muestra su opcion marcada con el color del propio control.
      for (const select of root.querySelectorAll('select')) {
        const fgCss = getComputedStyle(select).color;
        const shown = select.selectedOptions[0]?.textContent?.trim() ?? '';
        push(
          'text',
          `select #${select.id} muestra «${shown.slice(0, 30)}»`,
          4.5,
          () => parse(fgCss),
          (canvas) => backdrop(select, canvas).color,
        );
      }

      // Limites de control, SC 1.4.11: borde del campo contra el fondo que lo rodea.
      for (const field of root.querySelectorAll('input, select, textarea')) {
        const s = getComputedStyle(field);
        const border = parse(s.borderTopColor);
        push(
          'control',
          `borde de #${field.id} (${s.borderTopWidth})`,
          3,
          () => border,
          (canvas) => backdrop(field.parentElement!, canvas).color,
        );
      }
      for (const button of root.querySelectorAll('button')) {
        const s = getComputedStyle(button);
        const fill = parse(s.backgroundColor);
        push(
          'control',
          `relleno del boton «${button.textContent?.trim().slice(0, 30)}»`,
          3,
          () => fill,
          (canvas) => backdrop(button.parentElement!, canvas).color,
        );
      }
      return rows;
    },
    [state, focusOnly] as const,
  );
}

function formatRows(rows: Row[]): string {
  const head = '| estado | par | min | blanco | marfil | peor |\n|---|---|---|---|---|---|';
  const body = rows.map(
    (r) =>
      `| ${r.state} | ${r.what}${r.note ? ` (${r.note})` : ''} | ${r.needs} | ${r.white.toFixed(2)} | ${r.ivory.toFixed(2)} | ${r.worst.toFixed(2)}${r.worst < r.needs ? ' FALLA' : ''} |`,
  );
  return [head, ...body].join('\n');
}

test.describe('contrast', () => {
  test('every text and control boundary of the page passes on white and on ivory', async ({
    page,
  }) => {
    await stubWhatsApp(page);
    await openContact(page);

    const body = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    console.log(`Lienzo real del <body>: ${body}`);

    const rows: Row[] = [];
    rows.push(...(await measureContrast(page, 'inicial')));
    // Errores: envio invalido con todo vacio.
    await page.locator('button[type="submit"]').click();
    await expect(page.locator('#contact-name')).toHaveAttribute('aria-invalid', 'true');
    rows.push(...(await measureContrast(page, 'errores')));
    // Panel de envio: formulario valido.
    await fillValid(page);
    await page.locator('button[type="submit"]').click();
    await expect(page.locator('[aria-live="polite"] a[href^="https://wa.me"]')).toBeVisible();
    rows.push(...(await measureContrast(page, 'enviado')));

    // Anillo de foco de cada parada del recorrido con teclado (SC 1.4.11 / 2.4.11).
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('h1').click();
    for (let i = 0; i < 9; i++) {
      await page.keyboard.press('Tab');
      rows.push(...(await measureContrast(page, 'foco', true)));
    }

    console.log(formatRows(rows));

    const failing = rows.filter((r) => r.worst < r.needs);
    expect(
      failing.map((r) => `${r.state}: ${r.what} -> ${r.worst.toFixed(2)} (min ${r.needs})`),
    ).toEqual([]);
    // Una tabla vacia pasaria sin medir nada.
    expect(rows.filter((r) => r.kind === 'text').length).toBeGreaterThan(20);
    expect(rows.filter((r) => r.kind === 'control').length).toBeGreaterThan(5);
    expect(rows.filter((r) => r.kind === 'focus').length).toBe(9);
  });
});

/**
 * Medidas de maquetacion en el navegador, a 1280px y a 390px, incluidos los **huecos
 * verticales** entre bloques: en la portada un CTA quedo pegado a la entradilla con todo en
 * verde porque ningun test media el hueco, y el error estaba en la tabla, que omitia los
 * 24px que el contenedor da a cada hijo. Aqui lo que se mide es lo renderizado, no la tabla.
 */
type Box = { top: number; bottom: number; left: number; width: number; height: number };

async function layout(page: Page) {
  return page.evaluate(() => {
    const box = (el: Element): Box => {
      const b = el.getBoundingClientRect();
      return {
        top: b.top + scrollY,
        bottom: b.bottom + scrollY,
        left: b.left,
        width: b.width,
        height: b.height,
      };
    };
    const q = (selector: string) => document.querySelector(selector)!;
    const px = (el: Element, prop: string) =>
      parseFloat(getComputedStyle(el).getPropertyValue(prop));
    const form = q('app-contact form');
    const aside = q('app-contact aside');
    const links = Array.from(aside.querySelectorAll('a'));
    const [name, email] = Array.from(form.querySelectorAll('app-input'));
    return {
      container: box(q('app-contact > div')),
      containerPadX: px(q('app-contact > div'), 'padding-left'),
      h1: box(q('h1')),
      h1Size: px(q('h1'), 'font-size'),
      header: box(q('app-contact header')),
      grid: box(q('app-contact .grid')),
      columnGap: px(q('app-contact .grid'), 'column-gap'),
      form: box(form),
      formPad: px(form, 'padding-left'),
      formBorder: px(form, 'border-top-width'),
      children: Array.from(form.children).map((c) => box(c)),
      nameEmail: [box(name), box(email)],
      aside: box(aside),
      photo: box(aside.querySelector('img')!),
      cards: links.map((a) => ({
        ...box(a),
        pad: px(a, 'padding-left'),
        gap: px(a, 'column-gap'),
      })),
      button: box(form.querySelector('button[type="submit"]')!),
      scrollWidth: document.documentElement.scrollWidth,
    };
  });
}

test.describe('layout against the WEB frame', () => {
  test('at 1280px: 12-track grid split 7/5, 48px rhythm and 24px between form blocks', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openContact(page);
    const m = await layout(page);

    // Contenedor: max-w-content centrado, 32px a los lados, 48px sobre el titulo.
    expect(m.container.width).toBe(1200);
    expect(m.containerPadX).toBe(32);
    expect(m.h1.top - m.container.top, 'hueco sobre el titulo').toBe(48);
    expect(m.h1Size).toBe(48);
    // Cabecera -> rejilla: 48px.
    expect(m.grid.top - m.header.bottom, 'cabecera a rejilla').toBe(48);
    // Rejilla 7/5 con gap de 48px: pistas de (1136 - 11*48) / 12.
    const track = (m.grid.width - 11 * 48) / 12;
    expect(m.columnGap).toBe(48);
    expect(m.form.width).toBeCloseTo(7 * track + 6 * 48, 0);
    expect(m.aside.width).toBeCloseTo(5 * track + 4 * 48, 0);
    expect(m.aside.left - (m.form.left + m.form.width)).toBeCloseTo(48, 0);
    expect(m.aside.top, 'items-start: la columna lateral arranca arriba').toBe(m.form.top);
    // Tarjeta del formulario: 40px de padding (mas el borde de 1px).
    expect(m.formPad).toBe(40);
    // Ningun hijo vacio: en un flex con `gap`, un hijo de altura 0 sigue sumando su hueco, y
    // `space-y-6` del frame no tiene ninguno.
    expect(m.children.filter((c) => c.height === 0).length, 'hijo vacio en el formulario').toBe(0);
    // Entre bloques del formulario: 24px (el `space-y-6` del frame), todos los pares.
    const gaps = m.children.slice(1).map((c, i) => Math.round(c.top - m.children[i].bottom));
    expect(gaps, 'huecos verticales entre hijos del formulario').toEqual(gaps.map(() => 24));
    // Y bajo el ultimo bloque visible quedan exactamente 40px de padding + 1 de borde:
    // una region viva vacia como ultimo hijo anadia 24px mas.
    const lastBottom = m.children[m.children.length - 1].bottom;
    expect(m.form.bottom - lastBottom, 'aire bajo el ultimo bloque de la tarjeta').toBe(41);
    // Nombre y correo lado a lado, a 24px.
    expect(m.nameEmail[0].top).toBe(m.nameEmail[1].top);
    expect(m.nameEmail[1].left - (m.nameEmail[0].left + m.nameEmail[0].width)).toBe(24);
    // Columna lateral: foto 4:3, 24px a los enlaces (gap-6), 14px entre ellos (gap-3.5 de la
    // cuadricula) y tarjetas de 20px con el icono a 16px del texto (gap-4 de cada una).
    expect(m.photo.width / m.photo.height).toBeCloseTo(4 / 3, 2);
    expect(m.cards[0].top - m.photo.bottom, 'foto a enlaces').toBe(24);
    expect(m.cards[1].top - m.cards[0].bottom, 'entre enlaces').toBe(14);
    for (const card of m.cards) {
      expect(card.pad).toBe(20);
      expect(card.gap, 'icono a texto').toBe(16);
    }
  });

  test('at 390px: one column, 32px between form and side column, nothing overflows', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openContact(page);
    const m = await layout(page);

    expect(m.containerPadX).toBe(16);
    expect(m.h1.top - m.container.top).toBe(48);
    // Desviacion conocida: el frame pide 36px y la escala no tiene 36 (D-5); aqui `text-h2`.
    expect(m.h1Size).toBe(32);
    expect(m.grid.top - m.header.bottom).toBe(48);
    expect(m.formPad).toBe(24);
    expect(m.form.width).toBe(m.grid.width);
    expect(m.aside.top - m.form.bottom, 'formulario a columna lateral').toBe(32);
    // Nombre y correo apilados, a 24px.
    expect(m.nameEmail[1].top - m.nameEmail[0].bottom).toBe(24);
    const gaps = m.children.slice(1).map((c, i) => Math.round(c.top - m.children[i].bottom));
    expect(gaps).toEqual(gaps.map(() => 24));
    expect(m.children.filter((c) => c.height === 0).length, 'hijo vacio').toBe(0);
    expect(m.form.bottom - m.children[m.children.length - 1].bottom).toBe(25);
    expect(m.cards[0].top - m.photo.bottom).toBe(24);
    expect(m.cards[1].top - m.cards[0].bottom, 'entre enlaces').toBe(14);
    // Desviacion conocida (riesgo 6): el boton ocupa el ancho de la tarjeta porque su
    // etiqueta es mas larga que la columna, no porque lo pida el diseno.
    expect(m.button.left + m.button.width).toBeLessThanOrEqual(m.form.left + m.form.width);
    expect(m.scrollWidth, 'desbordamiento horizontal').toBeLessThanOrEqual(390);
  });
});
