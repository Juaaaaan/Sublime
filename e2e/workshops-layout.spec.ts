import { expect, test, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Tarea 5.6 del change `workshops-page`: `/talleres` medida contra las tablas de `design.md`
 * a 1280, 1024 y 390px. Sin captura del frame, la referencia son esas tablas. Las filas con
 * `got` son desviaciones conocidas: si alguien las arregla, el caso avisa.
 */

type Measure = Record<string, number | string>;

async function measure(page: Page): Promise<Measure> {
  return page.evaluate(() => {
    const q = (s: string) => document.querySelector(s) as HTMLElement | null;
    const box = (s: string) => q(s)?.getBoundingClientRect();
    const cols = (s: string) => getComputedStyle(q(s)!).gridTemplateColumns.split(' ').length;
    const css = (s: string, p: string) => getComputedStyle(q(s)!).getPropertyValue(p);
    const inner = q('app-talleres > div')!;
    const grid = q('app-workshop-card')!.parentElement!;
    const panel = q('#reserva')!;
    const panelGrid = panel.firstElementChild as HTMLElement;
    const formCard = q('#reserva form')!.parentElement!;
    const formCardCs = getComputedStyle(formCard);
    const row = q('#reserva form .grid')!;
    const selectMode = q('#workshop-field-mode') as HTMLSelectElement;
    const header = q('header')!;
    const links = Array.from(document.querySelectorAll<HTMLElement>('header nav a'));
    const brand = q('header a[href="/"] span')!;
    const zero = Array.from(
      document.querySelectorAll<HTMLElement>('#reserva form > *, #reserva [aria-live] > *'),
    )
      .filter((e) => e.getBoundingClientRect().height === 0)
      .map((e) => e.tagName);
    return {
      container: inner.getBoundingClientRect().width,
      containerPadX: parseFloat(getComputedStyle(inner).paddingLeft),
      cardCols: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
      cardGap: parseFloat(getComputedStyle(grid).columnGap),
      cardW: Math.round(q('app-workshop-card')!.getBoundingClientRect().width * 100) / 100,
      pillarCols: cols('app-pillars .grid'),
      panelGridCols: getComputedStyle(panelGrid).gridTemplateColumns.split(' ').length,
      panelGap: parseFloat(getComputedStyle(panelGrid).columnGap),
      textColW: Math.round((panelGrid.children[0] as HTMLElement).getBoundingClientRect().width),
      formColW: Math.round(formCard.getBoundingClientRect().width),
      formInnerW: Math.round(
        formCard.getBoundingClientRect().width -
          parseFloat(formCardCs.paddingLeft) -
          parseFloat(formCardCs.paddingRight),
      ),
      rowCols: getComputedStyle(row).gridTemplateColumns.split(' ').length,
      rowFieldW: Math.round(row.children[0].getBoundingClientRect().width),
      // El texto de un <select> no se mide con scrollWidth: se mide el texto seleccionado.
      selectClipped: (() => {
        const probe = document.createElement('span');
        const cs = getComputedStyle(selectMode);
        probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${cs.font}`;
        probe.textContent = selectMode.selectedOptions[0].textContent;
        document.body.appendChild(probe);
        const need = probe.getBoundingClientRect().width;
        probe.remove();
        const avail =
          selectMode.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        return need > avail ? 1 : 0;
      })(),
      summaryH: Math.round(box('app-faq details:not([open]) summary')!.height),
      zeroHeightChildren: zero.join(',') || 'none',
      pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
      headerH: Math.round(header.getBoundingClientRect().height),
      brandH: Math.round(brand.getBoundingClientRect().height),
      navLinkMaxH: Math.max(...links.map((l) => Math.round(l.getBoundingClientRect().height))),
      navCount: links.length,
      h1Size: css('h1', 'font-size'),
    };
  });
}

const WIDTHS = [1280, 1024, 390] as const;

for (const width of WIDTHS) {
  test(`/talleres at ${width}px matches design.md`, async ({ page }) => {
    await stubVercelInsights(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    const m = await measure(page);
    console.log(`Medidas a ${width}px:\n${JSON.stringify(m, null, 1)}`);

    expect(m['pageOverflow'], 'desbordamiento horizontal').toBeLessThanOrEqual(0);
    expect(m['zeroHeightChildren']).toBe('none');
    expect(m['summaryH']).toBe(60);
    expect(m['selectClipped']).toBe(0);

    if (width === 1280) {
      expect(m['container']).toBe(1200);
      expect(m['containerPadX']).toBe(48);
      expect(m['cardCols']).toBe(3);
      expect(m['cardGap']).toBe(32);
      expect(m['cardW']).toBeCloseTo(346.67, 1);
      expect(m['pillarCols']).toBe(4);
      expect(m['panelGridCols']).toBe(12);
      expect(m['panelGap']).toBe(40);
      expect(m['textColW']).toBe(562);
      expect(m['formColW']).toBe(390);
      expect(m['formInnerW']).toBe(326);
      expect(m['rowCols']).toBe(2);
      expect(m['rowFieldW']).toBe(155);
      expect(m['h1Size']).toBe('48px');
    }
    if (width === 1024) {
      expect(m['pillarCols']).toBe(2);
      expect(m['cardCols']).toBe(3);
    }
    if (width === 390) {
      expect(m['cardCols']).toBe(1);
      expect(m['pillarCols']).toBe(1);
      expect(m['h1Size']).toBe('32px');
    }
  });
}

/**
 * La barra de escritorio se partia entre ~768 y ~1150px; desde el change `mobile-responsive-pass`
 * solo existe desde 1280px (los anchos menores se miden en `header.spec.ts`).
 */
test('the header does not wrap or overflow at 1280 and 1440 with the Talleres link', async ({ page }) => {
  await stubVercelInsights(page);
  for (const width of [1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    const r = await page.evaluate(() => {
      const nav = document.querySelector('header nav')!.getBoundingClientRect();
      const links = Array.from(document.querySelectorAll<HTMLElement>('header nav a'));
      const brand = document.querySelector('header a[href="/"]')!.getBoundingClientRect();
      const nextRight = document.querySelector('header nav')!.parentElement!.lastElementChild!.getBoundingClientRect();
      return {
        brandH: Math.round(brand.height),
        brandRight: Math.round(brand.right),
        navLeft: Math.round(nav.left),
        navRight: Math.round(nav.right),
        actionsLeft: Math.round(nextRight.left),
        linkHeights: links.map((l) => Math.round(l.getBoundingClientRect().height)),
        linkCount: links.length,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    console.log(`Cabecera a ${width}px: ${JSON.stringify(r)}`);
    expect(r.overflow).toBeLessThanOrEqual(0);
    expect(r.linkCount, 'la barra se queda en siete enlaces').toBe(7);
    // 12px de caja mas 1px de relleno: una sola linea.
    expect(Math.max(...r.linkHeights), 'un enlace se parte en dos lineas').toBeLessThanOrEqual(13);
    expect(r.navRight, 'enlaces solapan las acciones').toBeLessThanOrEqual(r.actionsLeft);
    expect(r.navLeft, 'la marca solapa los enlaces').toBeGreaterThanOrEqual(r.brandRight);
  }
});

/**
 * Hallazgo de `design-qa` del change `workshops-page`: a 390px los enlaces de WhatsApp y de
 * correo de la reserva medían 20px de alto, por debajo de los 44px de un objetivo tactil comodo.
 */
for (const width of [1280, 390]) {
  test(`the booking contact links are at least 44px tall at ${width}px`, async ({ page }) => {
    await stubVercelInsights(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    const heights = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('#reserva ul a')).map((a) =>
        Math.round(a.getBoundingClientRect().height),
      ),
    );
    expect(heights.length, 'faltan los enlaces de WhatsApp y de correo').toBe(2);
    for (const h of heights) {
      expect(h, 'enlace de contacto de la reserva por debajo de 44px').toBeGreaterThanOrEqual(44);
    }
  });
}
