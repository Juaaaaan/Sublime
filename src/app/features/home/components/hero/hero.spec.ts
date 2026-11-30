import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';

import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { Hero } from './hero';

@Component({ template: '' })
class StubPage {}

/** Las dos rutas a las que apuntan los CTA, mas la de arranque. */
const testRoutes: Routes = [
  { path: '', component: StubPage },
  { path: 'colecciones', component: StubPage },
  { path: 'contacto', component: StubPage },
];

describe('Hero', () => {
  let component: Hero;
  let fixture: ComponentFixture<Hero>;
  let router: Router;

  const el = () => fixture.nativeElement as HTMLElement;
  const ctas = () => Array.from(el().querySelectorAll('a')) as HTMLAnchorElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Hero, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter(testRoutes)],
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(Hero);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ─────────────────────────────── Tarea 2.2 ───────────────────────────────
  /**
   * Estos cuatro casos son los que **muerden**: si `RouterLink` sale de los `imports` de
   * `hero.ts`, `routerLink` vuelve a ser un atributo inerte, el ancla se queda sin `href` y
   * los cuatro fallan. Comprobado quitando el import y ejecutando la suite, no deducido.
   */
  describe('CTAs that actually navigate (task 2.2)', () => {
    it('should render both CTAs as real anchors with an href', () => {
      const [collections, story] = ctas();

      expect(ctas().length).toBe(2);
      expect(collections.tagName).toBe('A');
      expect(collections.getAttribute('href')).toBe('/colecciones');
      expect(story.tagName).toBe('A');
      expect(story.getAttribute('href')).toBe('/contacto');
    });

    it('should navigate to the collections page when the primary CTA is clicked', async () => {
      document.body.appendChild(el());

      // `click()` es lo que el navegador sintetiza al pulsar Intro sobre un ancla; un
      // `KeyboardEvent` fabricado no es de confianza y no dispara la accion por defecto.
      ctas()[0].click();
      await fixture.whenStable();

      expect(router.url).toBe('/colecciones');
    });

    it('should navigate to the contact page when the secondary CTA is clicked', async () => {
      document.body.appendChild(el());

      ctas()[1].click();
      await fixture.whenStable();

      expect(router.url).toBe('/contacto');
    });

    it('should expose both CTAs to the keyboard with a visible focus ring', () => {
      document.body.appendChild(el());

      for (const cta of ctas()) {
        cta.focus();
        expect(document.activeElement).toBe(cta);
        expect(cta.className).toContain('focus-visible:outline-2');
        expect(cta.className).toContain('focus-visible:outline-offset-2');
        expect(cta.className).toContain('focus-visible:outline-primary');
      }
    });

    it('should not fall back to a non-anchor element carrying routerLink', () => {
      const fakes = el().querySelectorAll('[routerlink]:not(a), [tabindex]:not(a)');
      expect(fakes.length).toBe(0);
    });
  });

  // ─────────────────────────────── Tarea 2.1 ───────────────────────────────
  describe('asymmetric composition (task 2.1)', () => {
    it('should split the grid into 7 columns of text and 5 of visual, not 50/50', () => {
      const grid = el().querySelector('section > div') as HTMLElement;

      expect(grid.className).toContain('lg:grid-cols-12');
      expect(grid.querySelector('.lg\\:col-span-7')).toBeTruthy();
      expect(grid.querySelector('.lg\\:col-span-5')).toBeTruthy();
      // La mitad y mitad del hero anterior
      expect(el().innerHTML).not.toContain('md:w-1/2');
    });

    it('should wrap the section at 1200px with the gutter and the frame paddings', () => {
      const section = el().querySelector('section') as HTMLElement;

      expect(section.className).toContain('max-w-content');
      expect(section.className).toContain('px-gutter');
      expect(section.className).toContain('py-8');
      expect(section.className).toContain('lg:py-16');
    });

    it('should render the eyebrow as a pill with a decorative dot', () => {
      const pill = el().querySelector('p') as HTMLElement;

      expect(pill.textContent!.trim()).toBe('Intención hecha a mano');
      expect(pill.className).toContain('rounded-chip');
      expect(pill.className).toContain('bg-forest-mist/50');
      expect(pill.className).toContain('px-3');
      expect(pill.className).toContain('py-1.5');

      const dot = pill.querySelector('span') as HTMLElement;
      expect(dot.getAttribute('aria-hidden')).toBe('true');
      expect(dot.textContent!.trim()).toBe('');
    });

    it('should render a single h1 with the 48px scale', () => {
      const headings = el().querySelectorAll('h1');

      expect(headings.length).toBe(1);
      expect(headings[0].className).toContain('text-h1');
      expect(headings[0].className).toContain('tracking-h1');
    });

    it('should render the lead in body-lg weight 300 (decision D-5)', () => {
      const lead = el().querySelectorAll('p')[1];

      expect(lead.textContent).toContain('artesana autodidacta');
      expect(lead.className).toContain('text-body-lg');
      expect(lead.className).toContain('font-light');
    });

    it('should render the three figures over a rule, each with value and label', () => {
      const figures = el().querySelectorAll('.grid-cols-3 > div');

      expect(figures.length).toBe(3);
      expect((el().querySelector('.grid-cols-3') as HTMLElement).className).toContain(
        'border-forest-mist/60',
      );

      const values = Array.from(figures).map((f) => f.querySelector('p')!.textContent!.trim());
      expect(values).toEqual(['100%', '01/01', 'Madrid']);

      const labels = Array.from(figures).map((f) => f.querySelectorAll('p')[1].textContent!.trim());
      expect(labels).toEqual(['Flores reales', 'Piezas irrepetibles', 'Taller propio']);
    });

    it('should not use heavy shadows nor arbitrary values anywhere in the markup', () => {
      const markup = el().innerHTML;

      for (const banned of ['shadow-lg', 'shadow-xl', 'shadow-md', 'shadow-sm', 'drop-shadow']) {
        expect(markup).not.toContain(banned);
      }
      // Opacidades por debajo del 3:1 en el limite de un control (SC 1.4.11)
      expect(markup).not.toContain('border-deep-moss/30');
      expect(markup).not.toContain('hover:bg-sage-leaf');
    });
  });

  describe('visual mosaic', () => {
    it('should render both photographs with NgOptimizedImage and a translated alt', () => {
      const images = Array.from(el().querySelectorAll('img')) as HTMLImageElement[];

      expect(images.length).toBe(2);
      for (const image of images) {
        // `NgOptimizedImage` es quien copia `ngSrc` a `src` y quien pone `loading`: un
        // `<img src>` escrito a mano no tendria el atributo, asi que esta asercion falla si
        // la directiva se cae de los `imports`.
        expect(image.getAttribute('src')).toContain('images/home/');
        expect(image.hasAttribute('loading')).toBeTrue();
        expect(image.getAttribute('alt')!.length).toBeGreaterThan(0);
      }

      expect(images[0].getAttribute('alt')).toBe('Joyería artesanal de resina de Sublime');
      expect(images[1].getAttribute('alt')).toBe(
        'Lavanda seca, alicates y un pincel junto a dos piezas de resina con pan de oro, sobre la mesa del taller',
      );
    });

    it('should mark the main image as priority, since it is the LCP of the page', () => {
      const main = el().querySelectorAll('img')[0];

      expect(main.getAttribute('fetchpriority')).toBe('high');
      expect(main.getAttribute('loading')).toBe('eager');
    });

    it('should measure the frame: 400px main image, 96px overlap, 1 degree and a 96px seal', () => {
      document.body.appendChild(el());

      const mainFrame = el().querySelector('.rounded-card') as HTMLElement;
      expect(mainFrame.getBoundingClientRect().height).toBeCloseTo(400, 1);

      const toteCard = el().querySelector('.rotate-1') as HTMLElement;
      const toteStyles = getComputedStyle(toteCard);
      expect(toteStyles.marginTop).toBe('-96px');
      // Tailwind v4 gira con la propiedad `rotate`, no con `transform`.
      expect(toteStyles.rotate).toBe('1deg');
      // `offsetHeight` y no `getBoundingClientRect()`: la tarjeta esta girada, asi que su
      // caja envolvente mide 227px aunque la altura maquetada sean 220.
      expect((toteCard.querySelector('div') as HTMLElement).offsetHeight).toBe(220);

      const seal = el().querySelector('.size-24') as HTMLElement;
      const sealBox = seal.getBoundingClientRect();
      expect(sealBox.width).toBeCloseTo(96, 1);
      expect(sealBox.height).toBeCloseTo(96, 1);
      expect(seal.getAttribute('aria-hidden')).toBe('true');
    });

    it('should keep the seal decorative, with no text of its own', () => {
      const seal = el().querySelector('.size-24') as HTMLElement;

      expect(seal.textContent!.trim()).toBe('');
      expect(seal.querySelector('svg')).toBeTruthy();
    });
  });

  describe('translations', () => {
    it('should render the hero texts in the active language', () => {
      expect(el().querySelector('h1')!.textContent).toContain('Belleza');
      expect(el().querySelector('h1 em')!.textContent).toBe('etérea');
      expect(el().textContent).toContain('Ver colecciones');
      expect(el().textContent).toContain('Nuestra historia');
    });

    /**
     * Prueba el cambio de idioma en las **dos direcciones**. Al pasar `defaultLang` a `es`
     * este caso quedo pidiendo `setActiveLang('es')`, que es el idioma que ya estaba activo:
     * el test seguia verde sin que nada cambiase de idioma, y habria pasado igual con el
     * fichero `en` roto. La sonda tiene que ser el idioma que **no** es el de arranque.
     */
    it('should translate the hero texts when the language changes', async () => {
      const transloco = TestBed.inject(TranslocoService);

      expect(transloco.getActiveLang()).toBe('es');

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(el().querySelector('h1')!.textContent).toContain('Wearable');
      expect(el().querySelector('h1')!.textContent).not.toContain('Belleza');
      expect(el().querySelector('h1 em')!.textContent).toBe('ethereal');
      expect(el().querySelector('img')!.getAttribute('alt')).toBe(
        'Handcrafted resin jewelry by Sublime',
      );
      expect(el().textContent).toContain('View collections');
      expect(el().textContent).toContain('Our story');
      expect(el().textContent).toContain('Real flowers');

      transloco.setActiveLang('es');
      await fixture.whenStable();

      expect(el().querySelector('h1')!.textContent).toContain('Belleza');
      expect(el().querySelector('img')!.getAttribute('alt')).toBe(
        'Joyería artesanal de resina de Sublime',
      );
      expect(el().textContent).toContain('Ver colecciones');
      expect(el().textContent).toContain('Nuestra historia');
      expect(el().textContent).toContain('Flores reales');
    });
  });
});
