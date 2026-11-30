import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { Manifesto } from './manifesto';

/** Selectores de todo lo que un navegador puede enfocar con el tabulador. */
const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex], [contenteditable]';

/** Todos los textos visibles del componente, sin espacios ni nodos vacios. */
function visibleTexts(root: HTMLElement): string[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: string[] = [];

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent?.trim() ?? '';
    if (text.length > 0) texts.push(text);
  }

  return texts;
}

describe('Manifesto', () => {
  let component: Manifesto;
  let fixture: ComponentFixture<Manifesto>;

  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Manifesto, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(Manifesto);
    component = fixture.componentInstance;
    // Medir computado exige que el componente este en el documento con la hoja de estilos
    // de la aplicacion cargada, que es como se cazaron los 400px del mosaico del hero.
    document.body.appendChild(el());
    await fixture.whenStable();
  });

  afterEach(() => el().remove());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ─────────────────────────── Composicion (tarea 3.1) ───────────────────────────
  describe('composition against the frame table', () => {
    it('should wrap the section in ivory with 80px of vertical air', () => {
      const section = el().querySelector('section') as HTMLElement;
      const styles = getComputedStyle(section);

      expect(styles.paddingTop).toBe('80px');
      expect(styles.paddingBottom).toBe('80px');
      // `bg-ivory-surface`, el marfil de la tabla: #f8faf0
      expect(styles.backgroundColor).toBe('rgb(248, 250, 240)');
    });

    it('should split the grid into 5 columns of manifesto and 7 of story', () => {
      const grid = el().querySelector('section > div') as HTMLElement;

      expect(grid.className).toContain('lg:grid-cols-12');
      expect(grid.className).toContain('max-w-content');
      expect(grid.className).toContain('px-gutter');
      expect(grid.querySelector('.lg\\:col-span-5')).toBeTruthy();
      expect(grid.querySelector('.lg\\:col-span-7')).toBeTruthy();
    });

    /**
     * El detalle que es facil leer mal: el manifiesto **titula como el hero**, a 48px, no a
     * 32px. Se mide el tamano real en lugar de comparar la cadena `text-h1`, que pasaria
     * igual si el token dejara de emitir CSS.
     */
    it('should render the h2 at the 48px scale, not at 32px', () => {
      const headings = el().querySelectorAll('h2');
      expect(headings.length).toBe(1);

      const styles = getComputedStyle(headings[0]);
      expect(styles.fontSize).toBe('48px');
      expect(styles.fontWeight).toBe('700');
    });

    it('should leave the h1 to the hero and title the pillars as h3', () => {
      expect(el().querySelectorAll('h1').length).toBe(0);
      expect(el().querySelectorAll('h3').length).toBe(3);

      for (const pillarTitle of Array.from(el().querySelectorAll('h3'))) {
        expect(getComputedStyle(pillarTitle).fontSize).toBe('24px');
      }
    });

    it('should draw the 64x2px rule as decoration only', () => {
      const rule = el().querySelector('[aria-hidden="true"]') as HTMLElement;
      const box = rule.getBoundingClientRect();

      expect(box.width).toBeCloseTo(64, 1);
      expect(box.height).toBeCloseTo(2, 1);
      expect(rule.textContent!.trim()).toBe('');
    });

    it('should render the statement in italic weight 300 (decision D-8)', () => {
      const statement = el().querySelector('.lg\\:col-span-5 p:last-of-type') as HTMLElement;
      const styles = getComputedStyle(statement);

      expect(styles.fontSize).toBe('18px');
      expect(styles.fontWeight).toBe('300');
      expect(styles.fontStyle).toBe('italic');
    });

    it('should tell the story in two paragraphs of 18px and 16px', () => {
      const paragraphs = el().querySelectorAll('.lg\\:col-span-7 p');

      expect(paragraphs.length).toBe(2);
      expect(getComputedStyle(paragraphs[0]).fontSize).toBe('18px');
      expect(getComputedStyle(paragraphs[1]).fontSize).toBe('16px');
    });
  });

  // ─────────────────────────── Los tres pilares ───────────────────────────
  describe('the three value cards', () => {
    const cards = () => Array.from(el().querySelectorAll('app-content-card'));

    it('should reuse the pillar variant of the content card primitive', () => {
      expect(cards().length).toBe(3);

      for (const card of cards()) {
        const article = card.querySelector('article') as HTMLElement;
        const styles = getComputedStyle(article);

        // Variante `pillar`: radio de 8px y fondo blanco puro
        expect(styles.borderRadius).toBe('8px');
        expect(styles.backgroundColor).toBe('rgb(255, 255, 255)');
        // Cuerpo con 24px de padding
        expect(getComputedStyle(article.querySelector('div') as HTMLElement).padding).toBe('24px');
      }
    });

    it('should box each icon at 48x48 with a 4px radius', () => {
      for (const card of cards()) {
        const box = card.querySelector('span[aria-hidden="true"]') as HTMLElement;
        const rect = box.getBoundingClientRect();

        expect(rect.width).toBeCloseTo(48, 1);
        expect(rect.height).toBeCloseTo(48, 1);
        expect(getComputedStyle(box).borderRadius).toBe('4px');
      }
    });

    /**
     * `order-first` es lo que sube el icono sobre el titulo, porque el primitivo proyecta
     * `[cardMedia]` fuera del cuerpo con padding y aqui la caja tiene que ir dentro. Se mide
     * la posicion en pantalla: si la utilidad dejara de emitir CSS, el icono caeria debajo
     * del texto y este caso fallaria, mientras que comparar la cadena de clases pasaria.
     */
    it('should place the icon above the title on screen, not after the text', () => {
      for (const card of cards()) {
        const box = card.querySelector('span[aria-hidden="true"]') as HTMLElement;
        const heading = card.querySelector('h3') as HTMLElement;

        expect(box.getBoundingClientRect().bottom).toBeLessThanOrEqual(
          heading.getBoundingClientRect().top,
        );
      }
    });

    it('should keep the icons decorative: inline SVG, aria-hidden and no text', () => {
      for (const card of cards()) {
        const box = card.querySelector('span[aria-hidden="true"]') as HTMLElement;

        expect(box.getAttribute('aria-hidden')).toBe('true');
        expect(box.textContent!.trim()).toBe('');
        expect(box.querySelectorAll('svg').length).toBe(1);
      }

      // Tres trazos distintos, no el mismo icono tres veces
      const paths = cards().map((card) => card.querySelector('svg')!.innerHTML);
      expect(new Set(paths).size).toBe(3);
    });

    it('should not offer links to pages that do not exist yet (decision D-3)', () => {
      expect(el().querySelectorAll('a').length).toBe(0);
      expect(el().querySelectorAll(FOCUSABLE).length).toBe(0);
      expect(el().querySelectorAll('[routerlink]').length).toBe(0);
      expect(el().querySelectorAll('[role="link"]').length).toBe(0);
    });
  });

  // ─────────────────────────── Traducciones y contraste ───────────────────────────
  describe('translations', () => {
    it('should render the manifesto texts in the active language', () => {
      expect(el().querySelector('h2')!.textContent!.trim()).toBe('¿Qué es SUBLIME?');
      expect(el().textContent).toContain('El manifiesto');
      expect(el().textContent).toContain('Flores de verdad');
      expect(el().textContent).toContain('Resina que dura');
      expect(el().textContent).toContain('Una sola de cada');
    });

    /**
     * **Cero cadenas de interfaz en el marcado**, afirmado sin leer el fichero: todo texto
     * visible tiene que cambiar al cambiar de idioma. Si alguien escribe un literal en la
     * plantilla, ese texto aparece igual en los dos idiomas y la interseccion deja de estar
     * vacia. Comprobado que muerde: con el titulo escrito a mano en la plantilla, falla.
     */
    it('should have no hardcoded UI string: every visible text changes with the language', async () => {
      const transloco = TestBed.inject(TranslocoService);
      expect(transloco.getActiveLang()).toBe('es');

      const spanish = visibleTexts(el());
      expect(spanish.length).toBe(11); // antecabeza, titulo, declaracion, 2 parrafos, 3x(titulo+texto)

      transloco.setActiveLang('en');
      await fixture.whenStable();

      const english = visibleTexts(el());
      expect(english.length).toBe(spanish.length);
      expect(english.filter((text) => spanish.includes(text))).toEqual([]);

      expect(el().querySelector('h2')!.textContent!.trim()).toBe('What is SUBLIME?');
      expect(el().textContent).toContain('Real flowers');

      transloco.setActiveLang('es');
      await fixture.whenStable();
      expect(el().querySelector('h2')!.textContent!.trim()).toBe('¿Qué es SUBLIME?');
    });
  });

  describe('translations of the frame that our rules forbid', () => {
    /**
     * El frame pide `text-sage-leaf` en la antecabeza: 2.77:1 sobre marfil, que no cumple el
     * 4.5:1 de AA para texto. Va en `text-secondary` (#54634c, ~6.9:1). Se comprueba el color
     * computado, no la clase.
     */
    it('should not paint the eyebrow in sage-leaf, which fails AA as text', () => {
      const eyebrow = el().querySelector('.lg\\:col-span-5 p') as HTMLElement;

      expect(eyebrow.textContent!.trim()).toBe('El manifiesto');
      expect(getComputedStyle(eyebrow).color).toBe('rgb(84, 99, 76)');
      expect(getComputedStyle(eyebrow).color).not.toBe('rgb(140, 156, 130)');
      expect(el().innerHTML).not.toContain('sage-leaf');
    });

    it('should not use heavy shadows anywhere in the section', () => {
      const markup = el().innerHTML;

      for (const banned of ['shadow-lg', 'shadow-xl', 'shadow-md', 'shadow-sm', 'drop-shadow']) {
        expect(markup).not.toContain(banned);
      }
    });

    /**
     * El frame cierra la columna con una **cita entre comillas firmada «Notas desde mi banco
     * de trabajo»**, es decir atribuida a la dueña, y el texto lo escribio la IA de Stitch
     * (decision D-6). Se implementa como voz de la tienda, sin comillas y sin firma: poner
     * en boca de una persona palabras que no ha dicho es peor que un relleno cualquiera.
     */
    it('should not attribute a quote nobody has said', () => {
      const text = el().textContent!;

      expect(el().querySelectorAll('blockquote, cite, figcaption').length).toBe(0);
      expect(text).not.toContain('«');
      expect(text).not.toContain('"');
      expect(text).not.toContain('banco de trabajo');
    });
  });
});
