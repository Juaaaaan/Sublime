import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { Creations } from './creations';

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

describe('Creations', () => {
  let component: Creations;
  let fixture: ComponentFixture<Creations>;

  const el = () => fixture.nativeElement as HTMLElement;
  const cards = () => Array.from(el().querySelectorAll('app-content-card'));
  const band = () => el().querySelector('.grid > article:last-child') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Creations, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(Creations);
    component = fixture.componentInstance;
    // Medir computado exige el componente en el documento, con la hoja de estilos de la
    // aplicacion cargada: es como se cazaron los 400px del mosaico del hero.
    document.body.appendChild(el());
    await fixture.whenStable();
  });

  afterEach(() => el().remove());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ─────────────────────────── Cabecera de seccion (tarea 4.1) ───────────────────────────
  describe('section header against the frame table', () => {
    it('should give the section 80px of vertical air inside the 1200px container', () => {
      const section = el().querySelector('section') as HTMLElement;
      const container = section.firstElementChild as HTMLElement;

      expect(getComputedStyle(section).paddingTop).toBe('80px');
      expect(getComputedStyle(section).paddingBottom).toBe('80px');
      expect(getComputedStyle(container).maxWidth).toBe('1200px');
      expect(getComputedStyle(container).paddingLeft).toBe('24px');
    });

    it('should title the section at 48px, like the hero and the manifesto', () => {
      const headings = el().querySelectorAll('h2');
      expect(headings.length).toBe(1);

      const styles = getComputedStyle(headings[0]);
      expect(styles.fontSize).toBe('48px');
      expect(styles.fontWeight).toBe('700');
      expect(el().querySelectorAll('h1').length).toBe(0);
    });

    /**
     * La antecabeza unifica los dos valores que el frame usa para lo mismo (0.2em aqui,
     * 0.25em en las secciones 2 y 4) en `tracking-eyebrow-wide`. Se mide el espaciado
     * computado: 0.25em sobre 12px son 3px. Comparar la clase pasaria aunque el token
     * dejara de emitir CSS.
     */
    it('should space the eyebrow at 0.25em and keep it off sage-leaf', () => {
      const eyebrow = el().querySelector('header p') as HTMLElement;
      const styles = getComputedStyle(eyebrow);

      expect(styles.letterSpacing).toBe('3px');
      expect(styles.fontSize).toBe('12px');
      expect(styles.textTransform).toBe('uppercase');
      // `text-secondary` (#54634c, 6.10:1), no `text-sage-leaf` (#8c9c82, 2.77:1)
      expect(styles.color).toBe('rgb(84, 99, 76)');
    });

    /**
     * La trampa de este tema: `--spacing-md` (24px) ensombrece a `--container-md`, asi que
     * el `max-w-md` del frame habria dejado el parrafo **en 24px de ancho**. Se mide el
     * ancho maximo real, que es lo unico que distingue las dos cosas.
     */
    it('should cap the header copy at the lead width, not at the 24px of max-w-md', () => {
      const copy = el().querySelector('header p:last-of-type') as HTMLElement;

      expect(getComputedStyle(copy).maxWidth).toBe('448px');
      expect(getComputedStyle(copy).fontSize).toBe('16px');
    });
  });

  // ─────────────────────────── Rejilla bento ───────────────────────────
  describe('the bento grid of three product lines', () => {
    it('should lay out 7 + 5 columns on top and a full-width band below', () => {
      const grid = el().querySelector('header + div') as HTMLElement;
      const items = Array.from(grid.children) as HTMLElement[];

      expect(items.length).toBe(3);
      expect(grid.className).toContain('lg:grid-cols-12');
      expect(items[0].className).toContain('lg:col-span-7');
      expect(items[1].className).toContain('lg:col-span-5');
      expect(items[2].className).toContain('lg:col-span-12');
    });

    it('should build the first two lines with the feature variant of the primitive', () => {
      expect(cards().length).toBe(2);

      for (const card of cards()) {
        const article = card.querySelector('article') as HTMLElement;
        const styles = getComputedStyle(article);

        // Variante `feature`: radio de 16px (`rounded-card`, D-7) y `forest-mist/20`.
        // El fondo se comprueba por su canal alfa: Tailwind v4 compila la opacidad con
        // `color-mix`, asi que el navegador devuelve `oklab(... / 0.2)` y no un `rgba()`.
        expect(styles.borderRadius).toBe('16px');
        expect(styles.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
        expect(styles.backgroundColor).toMatch(/0\.2\s*\)$/);
        // Cuerpo con 32px de padding y titulo de 32px
        const body = article.lastElementChild as HTMLElement;
        expect(getComputedStyle(body).padding).toBe('32px');
        expect(getComputedStyle(card.querySelector('h3') as HTMLElement).fontSize).toBe('32px');
      }
    });

    it('should run the media 320px tall and bleed it to the card corner', () => {
      for (const card of cards()) {
        const media = card.querySelector('[cardMedia]') as HTMLElement;

        expect(media.getBoundingClientRect().height).toBeCloseTo(320, 0);
        // A sangre: el medio no esta dentro del cuerpo con padding
        expect(getComputedStyle(media).padding).toBe('0px');
      }
    });

    it('should show the jewellery photo with a translated alt and no photo for the bags', () => {
      const [jewellery, totes] = cards();
      const photo = jewellery.querySelector('img') as HTMLImageElement;

      expect(photo.getAttribute('src')).toContain('rc-most_earrings.png');
      expect(photo.alt).toContain('Pendientes de resina');

      // La linea de tote bags no tiene foto todavia (D8): ni imagen, ni alt inventado
      expect(totes.querySelectorAll('img').length).toBe(0);
      expect(totes.querySelector('[cardMedia]')!.getAttribute('aria-hidden')).toBe('true');
    });

    it('should tag the jewellery line with the shared chip primitive', () => {
      const [jewellery, totes] = cards();
      const chips = Array.from(jewellery.querySelectorAll('app-chip'));

      expect(chips.length).toBe(3);
      expect(totes.querySelectorAll('app-chip').length).toBe(0);

      for (const chip of chips) {
        const span = chip.querySelector('span') as HTMLElement;
        // Chip estatico: un `<span>`, no un `<button>`, y con la forma del sistema
        expect(chip.querySelector('button')).toBeNull();
        expect(getComputedStyle(span).borderRadius).toBe('12px');
        expect(getComputedStyle(span).textTransform).toBe('uppercase');
      }
    });
  });

  // ─────────────────────────── Banda de talleres ───────────────────────────
  describe('the workshops band', () => {
    /**
     * La banda **no es el primitivo**, y el test lo fija: si alguien la convierte en una
     * tercera variante de `app-content-card` para un unico consumidor, hay tres tarjetas
     * donde la seccion solo tiene dos.
     */
    it('should be composed here and not be a third variant of the card primitive', () => {
      expect(cards().length).toBe(2);
      expect(band().querySelector('app-content-card')).toBeNull();
      expect(band().tagName).toBe('ARTICLE');
    });

    it('should paint the band in deep moss with the 16px radius of the bento', () => {
      const styles = getComputedStyle(band());

      expect(styles.backgroundColor).toBe('rgb(44, 53, 40)');
      expect(styles.borderRadius).toBe('16px');
    });

    it('should title the band at 48px in ivory over 9:1 of contrast', () => {
      const title = band().querySelector('h3') as HTMLElement;
      const copy = band().querySelector('p') as HTMLElement;

      expect(getComputedStyle(title).fontSize).toBe('48px');
      expect(getComputedStyle(title).color).toBe('rgb(248, 250, 240)');
      // Texto de 18px en peso 300 (D-8) sobre `forest-mist`
      expect(getComputedStyle(copy).fontSize).toBe('18px');
      expect(getComputedStyle(copy).fontWeight).toBe('300');
      expect(getComputedStyle(copy).color).toBe('rgb(210, 220, 208)');
    });

    it('should pad the text column 32px and run the photo 280px tall', () => {
      const text = band().firstElementChild as HTMLElement;
      const media = band().lastElementChild as HTMLElement;

      expect(getComputedStyle(text).padding).toBe('32px');
      expect(media.getBoundingClientRect().height).toBeCloseTo(280, 0);
      expect((media.querySelector('img') as HTMLImageElement).alt).toContain('anillos de resina');
    });
  });

  // ─────────────────────────── D-3: ni un enlace ───────────────────────────
  describe('links to pages that do not exist yet (decision D-3)', () => {
    it('should present the three lines with nothing focusable in the whole section', () => {
      expect(el().querySelectorAll('a').length).toBe(0);
      expect(el().querySelectorAll(FOCUSABLE).length).toBe(0);
      expect(el().querySelectorAll('[routerlink]').length).toBe(0);
      expect(el().querySelectorAll('[role="link"]').length).toBe(0);
    });

    /**
     * El frame cierra la banda con un CTA «Descubrir Proximas Fechas». Se implementa como
     * frase y no como boton: un control que no hace nada es peor que ninguno.
     */
    it('should replace the workshops CTA with a sentence, not a dead button', () => {
      expect(band().querySelectorAll('button, a').length).toBe(0);
      expect(band().textContent).toContain('Las próximas fechas se anunciarán aquí.');
    });
  });

  // ─────────────────────────── Traducciones ───────────────────────────
  describe('translations', () => {
    it('should render the three lines in the active language', () => {
      expect(el().querySelector('h2')!.textContent!.trim()).toBe('Nuestras creaciones');
      expect(el().textContent).toContain('Joyería de resina');
      expect(el().textContent).toContain('Tote bags ilustradas');
      expect(el().textContent).toContain('Talleres de resina');
    });

    /**
     * **Cero cadenas de interfaz en el marcado**, afirmado sin leer el fichero: todo texto
     * visible cambia al cambiar de idioma, asi que la interseccion es/en queda vacia. Un
     * literal escrito en la plantilla aparece igual en los dos idiomas y rompe este caso.
     */
    it('should have no hardcoded UI string: every visible text changes with the language', async () => {
      const transloco = TestBed.inject(TranslocoService);
      expect(transloco.getActiveLang()).toBe('es');

      const spanish = visibleTexts(el());
      // antecabeza, titulo, texto, 2x(titulo+texto), 3 etiquetas, y 3 textos de la banda
      expect(spanish.length).toBe(13);

      transloco.setActiveLang('en');
      await fixture.whenStable();

      const english = visibleTexts(el());
      expect(english.length).toBe(spanish.length);
      expect(english.filter((text) => spanish.includes(text))).toEqual([]);

      expect(el().querySelector('h2')!.textContent!.trim()).toBe('Our creations');

      transloco.setActiveLang('es');
      await fixture.whenStable();
      expect(el().querySelector('h2')!.textContent!.trim()).toBe('Nuestras creaciones');
    });

    it('should translate the alternative text of every image too', async () => {
      const transloco = TestBed.inject(TranslocoService);
      const alts = () =>
        Array.from(el().querySelectorAll('img')).map((image) => (image as HTMLImageElement).alt);

      const spanish = alts();
      expect(spanish.length).toBe(2);
      expect(spanish.every((alt) => alt.trim().length > 0)).toBeTrue();

      transloco.setActiveLang('en');
      await fixture.whenStable();
      expect(alts().filter((alt) => spanish.includes(alt))).toEqual([]);

      transloco.setActiveLang('es');
      await fixture.whenStable();
    });
  });

  // ─────────────────── Lo que el frame pide y nuestras reglas prohiben ───────────────────
  describe('translations of the frame that our rules forbid', () => {
    it('should not use heavy shadows, sage-leaf hovers or bracket sizes', () => {
      const markup = el().innerHTML;

      for (const banned of [
        'shadow-lg',
        'shadow-xl',
        'shadow-md',
        'shadow-sm',
        'drop-shadow',
        'sage-leaf',
        'text-[',
        'rounded-[',
        '/30',
      ]) {
        expect(markup).withContext(banned).not.toContain(banned);
      }
    });

    /**
     * El frame nombra dos colecciones que nadie ha confirmado, y una de ellas —«Harry
     * Potter»— es propiedad intelectual de un tercero. Ninguna se implementa como nombre de
     * coleccion. Tampoco las afirmaciones sin verificar de la banda de talleres.
     */
    it('should not ship unverified claims or a third party trademark', () => {
      const text = el().textContent!;

      for (const claim of ['Harry Potter', 'Matcha', '8 personas', 'domicilio', 'Plazas']) {
        expect(text).withContext(claim).not.toContain(claim);
      }
    });
  });
});
