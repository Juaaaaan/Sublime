import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { QuoteBand } from './quote-band';

/** `rgb(68, 72, 65)` -> `[68, 72, 65]`. Vale igual para `rgba(...)`. */
function channels(color: string): [number, number, number] {
  const parts = color.match(/[\d.]+(?:e-?\d+)?/g);
  if (!parts || parts.length < 3) throw new Error(`color no reconocido: ${color}`);
  const [r, g, b] = parts.slice(0, 3).map((p) => Math.round(Number(p)));
  return [r, g, b];
}

/** Luminancia relativa de WCAG 2.1 (formula de la SC 1.4.3). */
function luminance(color: string): number {
  const [r, g, b] = channels(color).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Ratio de contraste entre dos colores calculados por el navegador, no estimado. */
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** El color real de un token de fondo, resuelto por la hoja de estilos de la aplicacion. */
function tokenColor(className: string): string {
  const probe = document.createElement('div');
  probe.className = className;
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return color;
}

/**
 * Monta un marcado en un **iframe del ancho pedido** y devuelve su documento.
 *
 * Karma corre con una ventana de 756px: ahi `md:` no se aplica y `sm:` si, de modo que ni el
 * tamano de escritorio de la cita ni la ocultacion del punto en movil se pueden comprobar en
 * la ventana del test. Un iframe tiene **su propia ventana grafica**, asi que las consultas de
 * medios se evaluan contra su ancho.
 *
 * El CSS se copia **ya resuelto**, no clonando los `<link>`: dentro de un iframe escrito con
 * `document.write` la base es `about:blank` y un href relativo no cargaria. La sonda del final
 * aborta si el CSS no llego: sin ella los `expect` medirian un documento desnudo.
 *
 * De paso rodea el fallo intermitente de la suite completa —un elemento desanclado del
 * documento con las clases intactas, que devuelve los valores por defecto del navegador—,
 * porque el iframe trae su propio documento y su propia copia de la hoja de estilos.
 */
async function renderAt(
  html: string,
  width: number,
): Promise<{ doc: Document; dispose: () => void }> {
  const frame = document.createElement('iframe');
  frame.style.cssText = `width:${width}px;height:900px;border:0;position:absolute;left:-9999px`;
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

  const probe = doc.querySelector('section > div') as HTMLElement;
  if (doc.defaultView!.getComputedStyle(probe).maxWidth !== '1200px') {
    throw new Error('el iframe se monto sin la hoja de estilos del proyecto');
  }

  return { doc, dispose: () => frame.remove() };
}

/**
 * Espera a que la hoja de estilos de la aplicacion este **aplicada** antes de medir: Karma la
 * sirve por `<link>` y un caso puede llegar a medir un documento al que todavia no se le ha
 * aplicado. La sonda lleva las utilidades escritas a mano aqui, no las del componente, para
 * que la espera no pueda enmascarar un fallo real del marcado.
 */
async function waitForProjectStyles(): Promise<void> {
  const probe = document.createElement('div');
  probe.className = 'max-w-content px-margin-safe py-8 text-body-md';
  document.body.appendChild(probe);

  const applied = () => {
    const s = getComputedStyle(probe);
    return s.maxWidth === '1200px' && s.paddingLeft === '32px' && s.fontSize === '16px';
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

describe('QuoteBand', () => {
  let component: QuoteBand;
  let fixture: ComponentFixture<QuoteBand>;

  const el = () => fixture.nativeElement as HTMLElement;
  const section = () => el().querySelector('section') as HTMLElement;
  const container = () => section().firstElementChild as HTMLElement;
  const quote = () => el().querySelector('p') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuoteBand, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(QuoteBand);
    component = fixture.componentInstance;
    // Medir computado exige el componente dentro del documento y con la hoja de estilos de la
    // aplicacion aplicada: una clase que no emite ni un byte de CSS pasa igual si solo se
    // compara la cadena de clases.
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el().remove());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ─────────────────── Tarea 3.1: medidas de la tabla «2.» ───────────────────
  describe('band against the WEB frame table', () => {
    it('should span the full width with 32px of padding and 24px of margin', () => {
      const styles = getComputedStyle(section());

      // La banda es de ancho completo: el limite de 1200px esta en el contenido, no aqui.
      expect(styles.maxWidth).toBe('none');
      expect(styles.paddingTop).toBe('32px');
      expect(styles.paddingBottom).toBe('32px');
      expect(styles.marginTop).toBe('24px');
      expect(styles.marginBottom).toBe('24px');
    });

    it('should rule the band above and below, and tint it', () => {
      const styles = getComputedStyle(section());

      expect(styles.borderTopWidth).toBe('1px');
      expect(styles.borderBottomWidth).toBe('1px');
      expect(styles.borderTopStyle).toBe('solid');
      // Filetes solo arriba y abajo: `border-y`, no un borde entero.
      expect(styles.borderLeftWidth).toBe('0px');
      expect(styles.borderRightWidth).toBe('0px');
      // Fondo tenue de verdad, no transparente.
      expect(styles.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    });

    it('should centre the content within 1200px, with the safe margin and a 12px gap', async () => {
      const styles = getComputedStyle(container());

      expect(styles.maxWidth).toBe('1200px');
      // 16px por debajo de `md` (Karma mide 756px) y el margen seguro de 32px desde ahi.
      expect(styles.paddingLeft).toBe('16px');
      expect(styles.paddingRight).toBe('16px');
      expect(styles.display).toBe('flex');
      expect(styles.justifyContent).toBe('center');
      expect(styles.alignItems).toBe('center');
      expect(styles.columnGap).toBe('12px');
      expect(getComputedStyle(quote()).textAlign).toBe('center');

      const wide = await renderAt(el().innerHTML, 1280);
      try {
        const box = wide.doc.querySelector('section > div') as HTMLElement;
        expect(wide.doc.defaultView!.getComputedStyle(box).paddingLeft).toBe('32px');
      } finally {
        wide.dispose();
      }
    });

    it('should set the quote in light italic, 16px on mobile and 18px on desktop', async () => {
      const narrow = await renderAt(el().innerHTML, 480);
      try {
        const styles = narrow.doc.defaultView!.getComputedStyle(
          narrow.doc.querySelector('p') as HTMLElement,
        );
        expect(styles.fontSize).toBe('16px');
        expect(styles.fontStyle).toBe('italic');
        expect(styles.fontWeight).toBe('300');
      } finally {
        narrow.dispose();
      }

      const wide = await renderAt(el().innerHTML, 1280);
      try {
        const styles = wide.doc.defaultView!.getComputedStyle(
          wide.doc.querySelector('p') as HTMLElement,
        );
        expect(styles.fontSize).toBe('18px');
        expect(styles.fontStyle).toBe('italic');
        expect(styles.fontWeight).toBe('300');
      } finally {
        wide.dispose();
      }
    });

    it('should show an 8px decorative dot on desktop and hide it on mobile', async () => {
      const wide = await renderAt(el().innerHTML, 1280);
      try {
        const visible = wide.doc.querySelector('span') as HTMLElement;
        const box = visible.getBoundingClientRect();

        expect(box.width).toBeCloseTo(8, 1);
        expect(box.height).toBeCloseTo(8, 1);
        expect(visible.getAttribute('aria-hidden')).toBe('true');
        expect(visible.textContent!.trim()).toBe('');
      } finally {
        wide.dispose();
      }

      const narrow = await renderAt(el().innerHTML, 480);
      try {
        const hidden = narrow.doc.querySelector('span') as HTMLElement;
        expect(narrow.doc.defaultView!.getComputedStyle(hidden).display).toBe('none');
      } finally {
        narrow.dispose();
      }
    });

    it('should read the quote above 4.5:1 over the band tint', () => {
      const color = getComputedStyle(quote()).color;
      // Peor caso: el fondo mas oscuro de los dos que se superponen (`surface-container-low`
      // al 70% sobre el lienzo marfil). `on-surface-variant` (#444841) da ~8:1.
      const tint = tokenColor('bg-surface-container-low');

      expect(channels(color)).toEqual([68, 72, 65]);
      expect(contrast(color, tint)).toBeGreaterThan(4.5);
    });

    it('should not use sage-leaf as text, nor arbitrary values or heavy shadows', () => {
      const markup = el().innerHTML;

      expect(markup).not.toContain('text-sage-leaf');
      for (const banned of ['shadow-lg', 'shadow-xl', 'shadow-md', 'shadow-sm', 'drop-shadow']) {
        expect(markup).not.toContain(banned);
      }
      expect(markup).not.toMatch(/[a-z]-\[/);
    });
  });

  // ─────────────────────────── Decision D-10 ───────────────────────────
  /**
   * El frame firma la frase como de **Virginia Woolf** y no hay nada que lo respalde. Estos
   * casos son los que impiden que vuelva: ni el apellido, ni una atribucion con guion largo
   * seguida de un nombre, ni el andamiaje semantico de una cita ajena.
   */
  describe('no attribution to a real person (D-10)', () => {
    it('should never name Virginia Woolf, in any language', async () => {
      const transloco = TestBed.inject(TranslocoService);

      for (const lang of ['es', 'en']) {
        transloco.setActiveLang(lang);
        await fixture.whenStable();
        expect(el().textContent).withContext(lang).not.toMatch(/woolf|virginia/i);
      }

      transloco.setActiveLang('es');
      await fixture.whenStable();
    });

    it('should carry no dash-signed attribution and no citation markup', () => {
      // «— Virginia Woolf», «– Alguien», «-- Alguien»: guion largo o corto seguido de nombre.
      expect(el().textContent).not.toMatch(/[—–]{1,2}\s*\p{Lu}/u);
      expect(el().querySelector('cite')).toBeNull();
      expect(el().querySelector('blockquote')).toBeNull();
      expect(el().querySelector('footer')).toBeNull();
      // Una sola linea de texto: no hay segundo parrafo donde esconder una firma.
      expect(el().querySelectorAll('p').length).toBe(1);
    });
  });

  describe('translations', () => {
    it('should take every visible string from Transloco, in both languages', async () => {
      const transloco = TestBed.inject(TranslocoService);

      expect(transloco.getActiveLang()).toBe('es');
      expect(quote().textContent!.trim()).toBe(
        'Lo hecho despacio se nota: cada pieza lleva el tiempo que necesita, no el que tendríamos prisa por darle.',
      );

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(quote().textContent!.trim()).toBe(
        'Slow work shows: every piece takes the time it needs, not the time we would rush it into.',
      );

      transloco.setActiveLang('es');
      await fixture.whenStable();

      expect(quote().textContent).toContain('Lo hecho despacio');
    });
  });
});
