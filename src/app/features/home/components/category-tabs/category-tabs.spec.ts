import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, Routes, provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { CategoryTabs } from './category-tabs';

@Component({ template: '' })
class StubPage {}

/** Las dos rutas a las que apuntan las tarjetas, mas la de arranque. */
const testRoutes: Routes = [
  { path: '', component: StubPage },
  { path: 'stock', component: StubPage },
  { path: 'joyeria', component: StubPage },
  { path: 'tote-bags', component: StubPage },
  { path: 'colecciones', component: StubPage },
];

/** Punto de ruptura `lg` de Tailwind: por debajo, las clases `lg:` no se aplican. */
const LG = 1024;

/** `rgb(84, 99, 76)` -> `[84, 99, 76]`; `rgba(44, 53, 40, 0.75)` -> `[44, 53, 40, 0.75]`. */
function channels(color: string): number[] {
  const parts = color.match(/[\d.]+(?:e-?\d+)?/g);
  if (!parts || parts.length < 3) throw new Error(`color no reconocido: ${color}`);
  return parts.slice(0, 4).map(Number);
}

/** Luminancia relativa de WCAG 2.1 (formula de la SC 1.4.3). */
function luminance(rgb: number[]): number {
  const [r, g, b] = rgb.slice(0, 3).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Ratio de contraste entre dos colores ya opacos. */
function contrast(a: number[], b: number[]): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * Compone un color con alfa sobre un fondo opaco. Se usa para medir el velo de la tarjeta
 * **sobre blanco**, que es la fotografia mas desfavorable que puede llegar.
 */
function over(color: number[], background: number[]): number[] {
  const alpha = color[3] ?? 1;
  return [0, 1, 2].map((i) => color[i] * alpha + background[i] * (1 - alpha));
}

/**
 * Las alfas de las paradas de un degradado, **sin suponer el formato del color**: Chrome
 * devuelve las paradas de Tailwind v4 en `oklab(... / 0.75)` y no en `rgba(...)`, asi que
 * una expresion que solo buscara `rgba` encontraria unicamente el `to-transparent` del
 * final y el caso pasaria en vacio. Eso le paso a la primera version de este fichero.
 */
function stopAlphas(backgroundImage: string): number[] {
  const stops = backgroundImage.match(/(?:rgba?|hsla?|oklab|oklch|lab|lch|color)\([^)]*\)/g) ?? [];
  return stops.map((stop) => {
    const slash = stop.match(/\/\s*([\d.]+)\s*\)/);
    if (slash) return Number(slash[1]);
    const parts = stop.match(/[\d.]+/g) ?? [];
    return parts.length >= 4 ? Number(parts[3]) : 1;
  });
}

const WHITE = [255, 255, 255];

/**
 * Monta un marcado en un **iframe de 1280px** y devuelve su documento. Copiado del patron
 * de `hero.spec.ts` y `craft-relaxation.spec.ts`: Karma corre a 756px, asi que las clases
 * `lg:` no llegan a aplicarse y medir el 7/5 en la ventana del test seria medir la pila de
 * movil. Tambien rodea el fallo intermitente de la suite completa, en el que un elemento
 * desanclado devuelve los valores por defecto del navegador con las clases intactas.
 */
async function renderAtDesktop(
  html: string,
  width = 1280,
): Promise<{ doc: Document; dispose: () => void }> {
  const frame = document.createElement('iframe');
  frame.style.cssText = `width:${width}px;height:1400px;border:0;position:absolute;left:-9999px`;
  document.body.appendChild(frame);

  const doc = frame.contentDocument!;
  doc.open();
  doc.write('<!doctype html><html><head></head><body></body></html>');
  doc.close();

  const css = Array.from(document.styleSheets)
    .flatMap((sheet) => {
      try {
        return Array.from(sheet.cssRules).map((rule) => rule.cssText);
      } catch {
        return [];
      }
    })
    .join('\n');
  const style = doc.createElement('style');
  style.textContent = css;
  doc.head.appendChild(style);

  doc.body.innerHTML = html;

  const probe = doc.querySelector('section') as HTMLElement;
  if (doc.defaultView!.getComputedStyle(probe).maxWidth !== '1200px') {
    throw new Error('el iframe de escritorio se monto sin la hoja de estilos del proyecto');
  }

  return { doc, dispose: () => frame.remove() };
}

/** Espera a que la hoja de estilos de la aplicacion este **aplicada** antes de medir. */
async function waitForProjectStyles(): Promise<void> {
  const probe = document.createElement('div');
  probe.className = 'max-w-content px-margin-safe py-16 text-body-lg';
  document.body.appendChild(probe);

  const applied = () => {
    const s = getComputedStyle(probe);
    return s.maxWidth === '1200px' && s.paddingLeft === '32px' && s.fontSize === '18px';
  };

  try {
    for (let i = 0; i < 200 && !applied(); i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    if (!applied()) throw new Error('la hoja de estilos del proyecto no llego a aplicarse');
  } finally {
    probe.remove();
  }
}

describe('CategoryTabs — «The Botanical Elements»', () => {
  let component: CategoryTabs;
  let fixture: ComponentFixture<CategoryTabs>;
  let router: Router;

  const el = () => fixture.nativeElement as HTMLElement;
  const section = () => el().querySelector('section') as HTMLElement;
  const eyebrow = () => el().querySelector('header p') as HTMLElement;
  const heading = () => el().querySelector('h2') as HTMLElement;
  const pills = () => Array.from(el().querySelectorAll('ul > li')) as HTMLElement[];
  const mosaic = () => el().querySelector('section > div') as HTMLElement;
  /** Las dos tarjetas del mosaico, enlacen o no: la de tote bags es un `<div>`. */
  const cards = () => Array.from(mosaic().children) as HTMLElement[];
  /** Solo las que son enlace de verdad. */
  const links = () => Array.from(el().querySelectorAll('a')) as HTMLAnchorElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryTabs, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter(testRoutes)],
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(CategoryTabs);
    component = fixture.componentInstance;
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el().remove());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ─────────────── Tarea 4.1: medidas de la tabla «3.» del frame WEB ───────────────
  describe('layout against the WEB frame', () => {
    it('should wrap the section at 1200px with the safe margin and 64px of air', async () => {
      const styles = getComputedStyle(section());

      expect(styles.maxWidth).toBe('1200px');
      // 16px por debajo de `md` (Karma mide 756px) y el margen seguro de 32px desde ahi.
      expect(styles.paddingLeft).toBe('16px');
      expect(styles.paddingRight).toBe('16px');
      expect(styles.paddingTop).toBe('64px');
      expect(styles.paddingBottom).toBe('64px');

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const wide = doc.defaultView!.getComputedStyle(doc.querySelector('section')!);
        expect(wide.paddingLeft).toBe('32px');
        expect(wide.paddingRight).toBe('32px');
      } finally {
        dispose();
      }
    });

    it('should head the section with a 12px eyebrow and a title of 28px, 32px from md', async () => {
      const eyebrowStyles = getComputedStyle(eyebrow());
      expect(eyebrowStyles.fontSize).toBe('12px');
      expect(eyebrowStyles.fontWeight).toBe('700');
      expect(eyebrowStyles.textTransform).toBe('uppercase');
      expect(parseFloat(eyebrowStyles.letterSpacing)).toBeCloseTo(1.2, 1);

      expect(el().querySelectorAll('h2').length).toBe(1);
      const headingStyles = getComputedStyle(heading());
      // `headline-lg-mobile` (28px) por debajo de `md`; `headline-lg` del frame (32px) desde ahi.
      expect(headingStyles.fontSize).toBe('28px');
      expect(headingStyles.marginTop).toBe('4px');

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const wide = doc.defaultView!.getComputedStyle(doc.querySelector('h2')!);
        expect(wide.fontSize).toBe('32px');
      } finally {
        dispose();
      }
    });

    it('should lay the mosaic out as 7 and 5 columns of 12 on a desktop viewport', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);

      try {
        const view = doc.defaultView!;
        const grid = doc.querySelector('section > div') as HTMLElement;
        const [wide, narrow] = Array.from(grid.querySelectorAll(':scope > *'));

        expect(view.getComputedStyle(grid).gridTemplateColumns.split(' ').length).toBe(12);
        expect(view.getComputedStyle(grid).columnGap).toBe('24px');

        const wideBox = wide.getBoundingClientRect();
        const narrowBox = narrow.getBoundingClientRect();
        // 7 pistas + 6 huecos frente a 5 pistas + 4 huecos: 1,42 veces mas ancha. Con un
        // reparto 6/6 la razon seria 1 y con 8/4 seria 2,05.
        expect(wideBox.width / narrowBox.width).toBeCloseTo(1.42, 1);
        expect(narrowBox.left).toBeGreaterThan(wideBox.right);
        expect(narrowBox.top).toBeCloseTo(wideBox.top, 0);
      } finally {
        dispose();
      }
    });

    it('should stack the mosaic on a narrow viewport', () => {
      expect(window.innerWidth).toBeLessThan(LG);
      const [first, second] = cards().map((card) => card.getBoundingClientRect());

      expect(second.top).toBeGreaterThanOrEqual(first.bottom);
    });

    it('should shape both cards in at least 16/10 with an 8px radius, with a photo only on the first', async () => {
      // Sin esto, el bucle de abajo pasaria en vacio si las tarjetas desaparecieran.
      expect(cards().length).toBe(2);
      const images = Array.from(el().querySelectorAll('img')) as HTMLImageElement[];
      // Una sola foto: no hay ninguna de tote bags en el repositorio (D8).
      expect(images.length).toBe(1);

      // `NgOptimizedImage` es quien copia `ngSrc` a `src`: un `<img src>` a mano no lo tendria.
      expect(images[0].getAttribute('src')).toContain('images/home/rc-most_earrings.png');
      // El alt describe la foto de verdad, no la seccion.
      expect(images[0].getAttribute('alt')).toContain('pendientes rectangulares de resina');
      expect(cards()[0].contains(images[0])).toBeTrue();

      for (const card of cards()) {
        const box = card.getBoundingClientRect();
        // Por debajo de `lg` la tarjeta crece: la lisa con su texto, la de foto con foto y texto.
        expect(box.width / box.height).toBeLessThanOrEqual(16 / 10 + 0.01);
        expect(card.lastElementChild!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
          box.top - 0.5,
        );
        expect(getComputedStyle(card).borderRadius).toBe('8px');
        expect(getComputedStyle(card).overflow).toBe('clip');
      }

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        for (const card of Array.from(doc.querySelectorAll('section > div > *'))) {
          const box = card.getBoundingClientRect();
          expect(box.width / box.height).toBeCloseTo(16 / 10, 2);
        }
      } finally {
        dispose();
      }
    });

    it('should let the tote bags card be only as tall as its text between md and lg', async () => {
      for (const width of [768, 900, 1023]) {
        const { doc, dispose } = await renderAtDesktop(el().innerHTML, width);
        try {
          const [photo, plain] = Array.from(doc.querySelectorAll('section > div > *'));
          const photoBox = photo.getBoundingClientRect();
          const plainBox = plain.getBoundingClientRect();
          const text = plain.lastElementChild!.getBoundingClientRect();

          // Comparten fila y arrancan a la misma altura, pero la lisa no se estira.
          expect(plainBox.left).toBeGreaterThan(photoBox.right);
          expect(plainBox.top).toBeCloseTo(photoBox.top, 0);
          expect(plainBox.height).withContext(`${width}px`).toBeCloseTo(text.height, 0);
          expect(plainBox.height).toBeLessThan(photoBox.height);
        } finally {
          dispose();
        }
      }
    });

    it('should put the photo clean above its text below lg, and fill the card with it from lg', async () => {
      const card = cards()[0];
      const media = () => card.querySelector('img')!.parentElement as HTMLElement;
      const photo = media().getBoundingClientRect();

      expect(window.innerWidth).toBeLessThan(LG);
      expect(photo.width / photo.height).toBeCloseTo(4 / 3, 2);
      expect(photo.top).toBeCloseTo(card.getBoundingClientRect().top, 0);
      expect(card.lastElementChild!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        photo.bottom - 0.5,
      );
      // Ni velo ni fundido sobre la foto.
      const overlays = Array.from(card.querySelectorAll<HTMLElement>('[aria-hidden="true"]'));
      expect(overlays.filter((o) => getComputedStyle(o).display !== 'none')).toEqual([]);

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const wide = doc.querySelector('section > div > a') as HTMLElement;
        const box = wide.getBoundingClientRect();
        const full = wide.querySelector('img')!.parentElement!.getBoundingClientRect();
        expect(full.width).toBeCloseTo(box.width, 0);
        expect(full.height).toBeCloseTo(box.height, 0);
      } finally {
        dispose();
      }
    });

    /**
     * La tarjeta de tote bags es la del frame —«Tote Bags & Lino»— y no se sustituye por otra
     * linea con foto: las tote bags son una de las tres lineas de negocio. Sin foto, pinta
     * Deep Moss liso a la vista, que es un hueco honesto hasta D8.
     */
    it('should draw the tote bags card on plain Deep Moss until it has a photo', () => {
      const totes = cards()[1];

      expect(totes.querySelector('img')).toBeNull();
      expect(totes.querySelector('[aria-hidden="true"]')).toBeNull();
      expect(channels(getComputedStyle(totes).backgroundColor).slice(0, 3)).toEqual([44, 53, 40]);
      expect(totes.textContent).toContain('Tote bags ilustradas');
    });
  });

  // ───────────────── Las pildoras: estaticas, y a proposito ─────────────────
  describe('the filter pills', () => {
    it('should render the five categories as 12px chips, tote bags included', () => {
      expect(pills().length).toBe(5);
      expect(pills()[4].textContent!.trim()).toBe('Tote bags');

      const chip = pills()[0].querySelector('app-chip > *') as HTMLElement;
      const styles = getComputedStyle(chip);
      expect(styles.borderRadius).toBe('12px');
      expect(styles.fontSize).toBe('12px');
      expect(styles.textTransform).toBe('uppercase');
    });

    /**
     * No son un control. `/stock` carga todo el stock disponible y no lee ningun parametro
     * de categoria, asi que una pildora accionable prometeria un filtro que no existe. Se
     * afirma por lo que el navegador puede enfocar, no por el nombre de una clase.
     */
    it('should not pretend to be a filter that does not filter', () => {
      const list = el().querySelector('ul') as HTMLElement;

      expect(list.querySelectorAll('button, a, [tabindex], [role]').length).toBe(0);

      const chip = list.querySelector('app-chip > *') as HTMLElement;
      chip.focus();
      expect(document.activeElement).not.toBe(chip);
    });
  });

  // ─────────── El fallo que esta tarea arregla: anclas de verdad (WCAG 2.1.1) ───────────
  describe('the mosaic cards are real links', () => {
    it('should render an anchor with an href where the page exists, and a plain div where it does not', () => {
      expect(cards().length).toBe(2);

      expect(cards()[0].tagName).toBe('A');
      // La tarjeta de pendientes lleva a `/joyeria` (change `jewelry-page`).
      expect(cards()[0].getAttribute('href')).toBe('/joyeria');
      expect(links().length).toBe(2);

      // La de tote bags enlaza a `/tote-bags` (change `tote-bags-page`).
      expect(cards()[1].tagName).toBe('A');
      expect(cards()[1].getAttribute('href')).toBe('/tote-bags');
    });

    it('should keep the tote bags card readable: Deep Moss, a link label and no nested control', () => {
      const totes = cards()[1];

      expect(channels(getComputedStyle(totes).backgroundColor).slice(0, 3)).toEqual([44, 53, 40]);
      expect(totes.textContent).toContain('Ver las tote bags');
      expect(totes.querySelectorAll('a, button, input, select, textarea, [tabindex], [role]').length).toBe(0);
    });

    it('should leave no routerLink on anything that is not an anchor', () => {
      expect(el().querySelectorAll('[routerlink]:not(a), [tabindex]:not(a)').length).toBe(0);
      // Tampoco un `role="link"` de repuesto sobre un `<div>`.
      expect(el().querySelectorAll('[role="link"]').length).toBe(0);
    });

    /**
     * Lo que este caso afirma, con precision: la tarjeta **es** un ancla con `href`, se
     * puede enfocar y, al activarla, navega. `click()` es lo que el navegador sintetiza al
     * pulsar Intro sobre un ancla enfocada.
     *
     * Lo que **no** afirma: que una pulsacion real de Intro navegue. Un `KeyboardEvent`
     * sintetico no es de confianza y no dispara la accion por defecto, de modo que un caso
     * escrito asi pasaria igual sobre el `<div [routerLink] tabindex="0">` roto —seria un
     * test que no prueba nada—. La pulsacion de verdad se comprueba en Playwright
     * (`e2e/keyboard.spec.ts`), con un evento de confianza, y el recorrido completo es la
     * tarea 7.1.
     */
    it('should be focusable and navigate when activated', async () => {
      expect(links().length).toBe(2);

      for (const [index, url] of ['/joyeria', '/tote-bags'].entries()) {
        const card = links()[index];
        card.focus();
        expect(document.activeElement).toBe(card);
        expect(card.className).toContain('focus-visible:outline-2');

        card.click();
        await fixture.whenStable();

        expect(router.url).toBe(url);
      }
    });

    it('should keep each card heading in the tree, 24px and under the title below md, 32px from md', async () => {
      expect(cards().length).toBe(2);
      for (const card of cards()) {
        const title = card.querySelector('h3');
        expect(title).toBeTruthy();
        const size = parseFloat(getComputedStyle(title as HTMLElement).fontSize);
        expect(size).toBe(24);
        expect(size).toBeLessThan(parseFloat(getComputedStyle(heading()).fontSize));
      }

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        for (const title of Array.from(doc.querySelectorAll('h3'))) {
          expect(doc.defaultView!.getComputedStyle(title).fontSize).toBe('32px');
        }
      } finally {
        dispose();
      }
    });
  });

  // ───────────────── Contraste calculado sobre el velo, no estimado ─────────────────
  describe('contrast over the photograph', () => {
    /**
     * El texto de la tarjeta va sobre una foto, asi que el fondo real es desconocido. Se
     * mide el **peor caso posible**: el velo compuesto sobre blanco. El frame deja el velo
     * en 75% solo en el borde inferior; aqui se exige que el bloque de texto quepa entero
     * en la mitad donde el velo no baja del 75%.
     */
    it('should keep the veil at 75% or more wherever the text sits', async () => {
      // El velo solo existe donde hay foto: la tarjeta lisa no lo necesita.
      const photoCards = cards().filter((card) => card.querySelector('img'));
      expect(photoCards.length).toBe(1);
      const card = photoCards[0];
      const veil = () => card.querySelector(':scope > span[aria-hidden="true"]') as HTMLElement;
      const text = card.lastElementChild as HTMLElement;

      // Por debajo de `lg` (Karma mide 756px) el velo de la tarjeta se retira y el texto sale
      // de la foto, sobre Deep Moss liso.
      expect(window.innerWidth).toBeLessThan(LG);
      expect(getComputedStyle(veil()).display).toBe('none');
      const solid = channels(getComputedStyle(text).backgroundColor);
      expect(solid.slice(0, 3)).toEqual([44, 53, 40]);
      expect(solid[3] ?? 1).toBe(1);

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const view = doc.defaultView!;
        const wide = doc.querySelector('section > div > a') as HTMLElement;
        const wideVeil = wide.querySelector(':scope > span[aria-hidden="true"]') as HTMLElement;
        const alphas = stopAlphas(view.getComputedStyle(wideVeil).backgroundImage);

        // Tres paradas: `from`, `via` y el `to-transparent` del final.
        expect(alphas.length).toBeGreaterThanOrEqual(3);
        // `from` al 90% y `via` al 75%: el minimo visible del degradado es el `via`.
        expect(Math.min(...alphas.filter((alpha) => alpha > 0))).toBeGreaterThanOrEqual(0.75);

        const cardBox = wide.getBoundingClientRect();
        const textBox = wide.lastElementChild!.getBoundingClientRect();
        // El `via` esta al 50% de la altura: por debajo, el velo solo sube. En el iframe el
        // texto, con 32px de relleno, empieza como muy arriba en esa mitad.
        expect((cardBox.bottom - textBox.top) / cardBox.height).toBeLessThanOrEqual(0.5);
      } finally {
        dispose();
      }
    });

    it('should read every card text above 4.5:1 against the worst photograph', () => {
      // El velo al 75% sobre una foto completamente blanca, que es lo mas desfavorable.
      // El color sale del token, no de un hex copiado aqui.
      const probe = document.createElement('div');
      probe.className = 'bg-deep-moss';
      document.body.appendChild(probe);
      const moss = channels(getComputedStyle(probe).backgroundColor);
      probe.remove();
      expect(moss.slice(0, 3)).toEqual([44, 53, 40]);

      const worstOverPhoto = over([...moss.slice(0, 3), 0.75], WHITE);

      expect(cards().length).toBe(2);
      for (const card of cards()) {
        // Con foto, el peor caso es el velo sobre blanco; sin ella, el fondo es Deep Moss liso.
        const worstBackground = card.querySelector('img') ? worstOverPhoto : moss.slice(0, 3);
        const texts = Array.from(
          card.lastElementChild!.querySelectorAll(':not([aria-hidden="true"])'),
        ) as HTMLElement[];
        // Antecabeza, titulo y descripcion, mas el rotulo del enlace si la tarjeta enlaza.
        expect(texts.length).toBeGreaterThanOrEqual(3);

        for (const node of texts) {
          const color = channels(getComputedStyle(node).color);
          expect(contrast(color, worstBackground))
            .withContext(`${node.tagName}: ${getComputedStyle(node).color}`)
            .toBeGreaterThan(4.5);
        }
      }
    });

    it('should use no sage-leaf text, no arbitrary values and no heavy shadows', () => {
      const markup = el().innerHTML;

      expect(markup).not.toContain('text-sage-leaf');
      expect(markup).not.toContain('text-primary-fixed-dim');
      for (const banned of ['shadow-lg', 'shadow-xl', 'shadow-md', 'shadow-sm', 'drop-shadow']) {
        expect(markup).not.toContain(banned);
      }
      // Cualquier valor entre corchetes: proporciones, sombras literales, hex en linea.
      expect(markup).not.toMatch(/[a-z]-\[/);
    });
  });

  // ─────────────────────────── Texto, todo por Transloco ───────────────────────────
  describe('translations', () => {
    it('should render the section texts in the active language', () => {
      expect(eyebrow().textContent!.trim()).toBe('El catálogo');
      expect(heading().textContent!.trim()).toBe('Lo botánico, pieza a pieza');
      expect(pills().map((pill) => pill.textContent!.trim())).toEqual([
        'Pendientes',
        'Colgantes',
        'Pulseras',
        'Anillos',
        'Tote bags',
      ]);
      expect(cards()[0].textContent).toContain('Flores prensadas');
      expect(cards()[1].textContent).toContain('Tote bags ilustradas');
    });

    it('should translate every visible string when the language changes', async () => {
      const transloco = TestBed.inject(TranslocoService);
      expect(transloco.getActiveLang()).toBe('es');

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(eyebrow().textContent!.trim()).toBe('The catalogue');
      expect(heading().textContent!.trim()).toBe('Botanicals, piece by piece');
      expect(pills()[1].textContent!.trim()).toBe('Pendants');
      expect(cards()[0].textContent).toContain('Pressed flowers');
      expect(cards()[1].textContent).toContain('Illustrated tote bags');
      expect(el().querySelector('img')!.getAttribute('alt')).toContain('resin earrings');

      transloco.setActiveLang('es');
      await fixture.whenStable();

      expect(eyebrow().textContent!.trim()).toBe('El catálogo');
    });

    /**
     * Cero cadenas de interfaz en el marcado. No se comprueba leyendo el HTML —ahi ya estan
     * interpoladas— sino al reves: en ingles ningun texto visible puede seguir en espanol.
     */
    it('should take every visible string from Transloco, with no copy left in the markup', async () => {
      const transloco = TestBed.inject(TranslocoService);
      const spanish = new Set<string>();

      const visible = () => {
        const walker = document.createTreeWalker(el(), NodeFilter.SHOW_TEXT);
        const texts: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent?.trim() ?? '';
          if (text.length > 0) texts.push(text);
        }
        return texts;
      };

      for (const text of visible()) spanish.add(text);
      expect(spanish.size).toBeGreaterThan(5);

      transloco.setActiveLang('en');
      await fixture.whenStable();

      // «Tote bags» se escribe igual en los dos idiomas: es un prestamo que el propio frame usa
      // en espanol. No es una cadena olvidada en la plantilla, y viene de su clave igualmente.
      const sameInBothLanguages = new Set(['Tote bags']);
      for (const text of visible()) {
        if (sameInBothLanguages.has(text)) continue;
        expect(spanish.has(text)).withContext(text).toBeFalse();
      }

      transloco.setActiveLang('es');
      await fixture.whenStable();
    });
  });
});
