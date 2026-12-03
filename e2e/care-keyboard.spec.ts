import { expect, test, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Tarea 5.3 del change `care-times-update`: `/cuidados` es una pagina **de solo lectura**
 * (spec «A read-only page»). La puerta de teclado de las demas paginas («el foco recorre los
 * botones y los enlaces») se invierte: **nada del contenido** recibe el foco ni se anuncia como
 * boton, enlace o dialogo; `Tab` desde el principio pasa directo de la cabecera al pie.
 *
 * La hidratacion se comprueba en `console.spec.ts` (`/cuidados` esta en `routes.ts`) con
 * `npm run build:dev` + `npm run test:e2e:hydration`.
 */

/** Todo lo que dentro del contenido de la pagina es enfocable o se anuncia como control. */
async function interactiveInside(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const root = document.querySelector('app-health-care')!;
    const out: string[] = [];
    const roles = [
      'button',
      'link',
      'dialog',
      'alertdialog',
      'menuitem',
      'tab',
      'checkbox',
      'switch',
    ];
    for (const el of root.querySelectorAll<HTMLElement>('*')) {
      const role = el.getAttribute('role');
      const native = el.matches(
        'a[href], button, input, select, textarea, summary, details, dialog, [contenteditable], iframe, audio[controls], video[controls]',
      );
      // `tabIndex` vale -1 en un elemento no enfocable y >= 0 en uno enfocable (nativo o con
      // el atributo).
      if (
        native ||
        el.tabIndex >= 0 ||
        (role && roles.includes(role)) ||
        el.hasAttribute('tabindex')
      ) {
        out.push(
          `${el.tagName.toLowerCase()}${role ? `[role=${role}]` : ''} «${(el.textContent ?? '').trim().slice(0, 30)}»`,
        );
      }
    }
    return out;
  });
}

/** Recorre `Tab` y dice, para cada parada, en que zona de la pagina cae. */
async function tabStops(page: Page, max = 40): Promise<{ zone: string; label: string }[]> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const stops: { zone: string; label: string }[] = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const zone = el.closest('app-health-care')
        ? 'contenido'
        : el.closest('header')
          ? 'cabecera'
          : el.closest('footer')
            ? 'pie'
            : 'otro';
      return {
        zone,
        label: `${el.tagName.toLowerCase()} «${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}»`,
      };
    });
    if (!stop) break;
    stops.push(stop);
  }
  return stops;
}

test.describe('/cuidados es de solo lectura', () => {
  test.beforeEach(async ({ page }) => {
    await stubVercelInsights(page);
  });

  for (const lang of ['es-ES', 'en-US']) {
    test(`ningun elemento del contenido es enfocable ni se anuncia como control (${lang})`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ locale: lang });
      const page = await context.newPage();
      await stubVercelInsights(page);
      await page.goto('/cuidados', { waitUntil: 'networkidle' });

      // Un recorrido que no ve el contenido pasaria en verde sin medir nada.
      expect(await page.locator('app-health-care li').count()).toBeGreaterThan(10);
      expect(await interactiveInside(page)).toEqual([]);
      await context.close();
    });
  }

  test('Tab pasa de la cabecera al pie sin parar en el contenido', async ({ page }) => {
    await page.goto('/cuidados', { waitUntil: 'networkidle' });
    const stops = await tabStops(page);
    console.log(
      'Orden de foco en /cuidados:\n  ' + stops.map((s) => `${s.zone}: ${s.label}`).join('\n  '),
    );

    const zones = stops.map((s) => s.zone);
    expect(zones, 'la cabecera no recibe el foco').toContain('cabecera');
    expect(zones, 'el pie no recibe el foco').toContain('pie');
    expect(zones, 'el contenido recibio el foco').not.toContain('contenido');
    expect(zones[0], 'el primer Tab no va a la cabecera').toBe('cabecera');
    // Directo: todo lo de la cabecera va antes que lo del pie, sin nada en medio.
    expect(zones.lastIndexOf('cabecera')).toBeLessThan(zones.indexOf('pie'));
  });

  test('carga sin avisos ni errores de consola', async ({ page }) => {
    const messages: { type: string; text: string }[] = [];
    const exceptions: string[] = [];
    page.on('console', (m) => messages.push({ type: m.type(), text: m.text() }));
    page.on('pageerror', (e) => exceptions.push(e.message));

    await page.goto('/cuidados', { waitUntil: 'networkidle' });

    expect(exceptions, 'excepciones sin capturar').toEqual([]);
    expect(
      messages.filter((m) => m.type === 'error' || m.type === 'warning'),
      'avisos o errores de consola',
    ).toEqual([]);
  });

  test('la comprobacion muerde: un boton en la seccion oscura se detecta', async ({ page }) => {
    await page.goto('/cuidados', { waitUntil: 'networkidle' });
    expect(await interactiveInside(page)).toEqual([]);

    // Es lo que haria alguien al implementar «Ver Politicas Completas» sin cambiar este caso.
    await page.evaluate(() => {
      const b = document.createElement('button');
      b.textContent = 'Ver políticas completas';
      document.querySelector('app-shipping-section section > div')!.appendChild(b);
    });
    expect(await interactiveInside(page)).toEqual(['button «Ver políticas completas»']);
    const zones = (await tabStops(page)).map((s) => s.zone);
    expect(zones, 'Tab no llego al boton anadido').toContain('contenido');
  });

  test('la comprobacion muerde: un enlace y un tabindex tambien', async ({ page }) => {
    await page.goto('/cuidados', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      const a = document.createElement('a');
      a.href = '/contacto';
      a.textContent = 'enlace';
      document.querySelector('app-craft-line article')!.appendChild(a);
      document.querySelector('app-care-highlights li')!.setAttribute('tabindex', '0');
    });
    expect((await interactiveInside(page)).length).toBe(2);
  });
});

test.describe('/cuidados: iconos decorativos y tarjetas sin huecos', () => {
  test.beforeEach(async ({ page }) => {
    await stubVercelInsights(page);
  });

  test('los 18 iconos estan ocultos a las tecnologias de asistencia, sin titulo ni foco', async ({
    page,
  }) => {
    await page.goto('/cuidados', { waitUntil: 'networkidle' });
    const icons = await page.evaluate(() =>
      Array.from(document.querySelectorAll('app-health-care svg')).map((svg) => ({
        hidden: svg.getAttribute('aria-hidden'),
        focusable: svg.getAttribute('focusable'),
        title: svg.querySelector('title') !== null,
        label: svg.hasAttribute('aria-label') || svg.hasAttribute('aria-labelledby'),
        role: svg.getAttribute('role'),
        // El mismo significado esta dicho con texto: el icono nunca es lo unico del contenedor.
        textNearby: (svg.closest('li, div, h3, p, span')?.parentElement?.textContent ?? '').trim()
          .length,
      })),
    );
    expect(icons).toHaveLength(18);
    for (const icon of icons) {
      expect(icon).toMatchObject({
        hidden: 'true',
        focusable: 'false',
        title: false,
        label: false,
        role: null,
      });
      expect(icon.textNearby).toBeGreaterThan(0);
    }
  });

  for (const locale of ['es-ES', 'en-US']) {
    test(`la tarjeta de entrega en mano nombra los cuatro municipios sin quedar rota (${locale})`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ locale });
      const page = await context.newPage();
      await stubVercelInsights(page);
      await page.goto('/cuidados', { waitUntil: 'networkidle' });

      const card = await page.evaluate(() => {
        const el = document.querySelectorAll(
          'app-shipping-section section > div > div:nth-child(2) > div',
        )[1];
        const text = (s: string) => el.querySelector(s)?.textContent?.trim() ?? '';
        return {
          title: text('h3'),
          paragraphs: Array.from(el.querySelectorAll('p')).map((p) => (p.textContent ?? '').trim()),
          strong: el.querySelectorAll('strong').length,
          height: el.getBoundingClientRect().height,
          overflowX: el.scrollWidth > el.clientWidth,
        };
      });
      expect(card.title.length).toBeGreaterThan(0);
      // Cifra, texto y pie: tres parrafos con contenido, sin ninguno vacio.
      expect(card.paragraphs).toHaveLength(3);
      expect(card.paragraphs.every((p) => p.length > 3)).toBe(true);
      // La lista en negrita y la gratuidad (change `cart-whatsapp-checkout`), sin huecos raros.
      expect(card.strong).toBe(1);
      for (const town of ['Perales de Tajuña', 'Tielmes', 'Morata de Tajuña', 'Arganda del Rey']) {
        expect(card.paragraphs[1]).toContain(town);
      }
      expect(card.paragraphs[1]).toMatch(/gratuita|free/i);
      expect(card.paragraphs[1]).not.toMatch(/ \.$|\s{2,}/);
      expect(card.height).toBeGreaterThan(100);
      expect(card.overflowX).toBe(false);

      // Ningun encabezado, parrafo, consejo ni cifra de la pagina esta vacio.
      const empty = await page.evaluate(() =>
        Array.from(document.querySelectorAll('app-health-care :is(h1, h2, h3, p, li, strong)'))
          .filter((el) => !(el.textContent ?? '').trim())
          .map((el) => el.tagName),
      );
      expect(empty).toEqual([]);
      await context.close();
    });
  }
});
