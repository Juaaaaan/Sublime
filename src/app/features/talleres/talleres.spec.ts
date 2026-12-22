import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { Talleres } from './talleres';
import { routes } from '../../app.routes';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import en from '../../../../public/i18n/en.json';
import es from '../../../../public/i18n/es.json';

/** Lo que la pagina no puede afirmar mientras nadie lo confirme (D5, O-2, O-3 y retiradas). */
const FORBIDDEN = /[€$£]|\bEUR\b|Madrid|6-8|\b25\b|\b24\b|biodegrad|no t[oó]xic|non-toxic|dossier/i;

describe('Talleres', () => {
  let fixture: ComponentFixture<Talleres>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Talleres, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Talleres);
    el = fixture.nativeElement;
    document.body.appendChild(el);
    await fixture.whenStable();
  });

  afterEach(() => el.remove());

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('header', () => {
    it('should have a single h1 that names the page', () => {
      const h1s = el.querySelectorAll('h1');
      expect(h1s.length).toBe(1);
      expect(h1s[0].textContent?.trim()).toBe('Experiencias y talleres creativos');
    });

    it('should show the badge, the lead and three traits, with the bullets hidden from assistive tech', () => {
      expect(el.querySelector('header > p')?.textContent?.trim()).toBe('Presencial y a domicilio');
      expect(el.querySelectorAll('header ul li').length).toBe(3);
      const bullets = el.querySelectorAll('header ul span[aria-hidden="true"]');
      expect(bullets.length).toBe(2);
      expect(el.querySelectorAll('header ul svg[aria-hidden="true"]').length).toBe(3);
      expect(el.querySelectorAll('header > p svg').length).toBe(1);
    });

    it('should follow the active language', async () => {
      const spanish = el.querySelector('header')?.textContent;
      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();
      expect(el.querySelector('h1')?.textContent?.trim()).toBe(
        'Creative experiences and workshops',
      );
      expect(el.querySelector('header')?.textContent).not.toBe(spanish);
    });
  });

  describe('route and SEO', () => {
    it('should be lazy loaded at /talleres with the workshops SEO key', () => {
      const page = routes[0].children?.find((route) => route.path === 'talleres');
      expect(page).toBeDefined();
      expect(page?.data?.['seo']).toBe('workshops');
      expect(page?.loadComponent).toEqual(jasmine.any(Function));
    });

    it('should carry the title and description the document title comes from, in both languages', () => {
      for (const dict of [es, en]) {
        expect(dict.seo.workshops.title.length).toBeGreaterThan(0);
        expect(dict.seo.workshops.description.length).toBeGreaterThan(0);
      }
      expect(es.seo.workshops.title).not.toBe(en.seo.workshops.title);
    });
  });

  describe('translations (5.1)', () => {
    const flatten = (node: object, prefix: string): string[] =>
      Object.entries(node).flatMap(([key, value]) =>
        typeof value === 'object' && value !== null
          ? flatten(value, `${prefix}${key}.`)
          : [`${prefix}${key}`],
      );

    /** Lista cerrada de claves que la pagina usa: una huerfana o ausente rompe el test. */
    const USED = [
      'hero.badge',
      'hero.title',
      'hero.lead',
      'hero.traits.materials',
      'hero.traits.groups',
      'hero.traits.experience',
      'home.eyebrow',
      'home.title',
      'home.body',
      'home.features.material',
      'home.features.groups',
      'home.features.advice',
      'home.cta',
      'catalog.eyebrow',
      'catalog.title',
      'items.badge',
      'items.reserve',
      'items.labels.duration',
      'items.labels.level',
      'items.labels.includes',
      'items.labels.takeaway',
      'items.wire.title',
      'items.wire.description',
      'items.wire.duration',
      'items.wire.level',
      'items.wire.includes',
      'items.wire.takeaway',
      'items.uv-resin.title',
      'items.uv-resin.description',
      'items.uv-resin.duration',
      'items.uv-resin.level',
      'items.uv-resin.includes',
      'items.uv-resin.takeaway',
      'items.totes.title',
      'items.totes.description',
      'items.totes.duration',
      'items.totes.level',
      'items.totes.includes',
      'items.totes.takeaway',
      'pillars.eyebrow',
      'pillars.title',
      'pillars.lead',
      'pillars.materials.title',
      'pillars.materials.text',
      'pillars.guidance.title',
      'pillars.guidance.text',
      'pillars.home.title',
      'pillars.home.text',
      'pillars.pieces.title',
      'pillars.pieces.text',
      'faq.eyebrow',
      'faq.title',
      'faq.experience.question',
      'faq.experience.answer',
      'faq.home.question',
      'faq.home.answer',
      'faq.gift.question',
      'faq.gift.answer',
      'booking.badge',
      'booking.title',
      'booking.lead',
      'booking.whatsapp',
      'booking.whatsappDraft',
      'booking.email',
      'booking.newTab',
      'booking.notice',
      'booking.privacy',
      'booking.submit',
      'booking.form.title',
      'booking.form.workshop',
      'booking.form.workshopPlaceholder',
      'booking.form.workshopCustom',
      'booking.form.mode',
      'booking.form.modePlaceholder',
      'booking.form.modes.studio',
      'booking.form.modes.home',
      'booking.form.people',
      'booking.form.name',
      'booking.form.namePlaceholder',
      'booking.form.notes',
      'booking.form.notesPlaceholder',
      'booking.errors.workshopRequired',
      'booking.errors.modeRequired',
      'booking.errors.peopleRequired',
      'booking.errors.peopleInvalid',
      'booking.errors.nameRequired',
      'booking.errors.tooLong',
      'booking.sent.body',
      'booking.sent.again',
      'booking.draft.greeting',
      'booking.draft.workshop',
      'booking.draft.mode',
      'booking.draft.people',
      'booking.draft.name',
      'booking.draft.notes',
      'items.totes.photo_alt',
    ].map((key) => `workshops.${key}`);

    it('should carry exactly the same workshops keys in Spanish and English', () => {
      expect(flatten(en.workshops, 'workshops.').sort()).toEqual(
        flatten(es.workshops, 'workshops.').sort(),
      );
    });

    it('should have no workshops key the page does not use, and use none that is missing', () => {
      expect(flatten(es.workshops, 'workshops.').sort()).toEqual([...USED].sort());
    });

    it('should translate every used key in both languages, with no empty text', () => {
      const transloco = TestBed.inject(TranslocoService);
      for (const key of USED) {
        const spanish = transloco.translate(key, {}, 'es');
        const english = transloco.translate(key, {}, 'en');
        expect(spanish.trim()).withContext(key).not.toBe('');
        expect(spanish).withContext(`${key} (es)`).not.toBe(key);
        expect(english).withContext(`${key} (en)`).not.toBe(key);
      }
    });

    it('should carry the SEO and footer keys in both languages', () => {
      for (const dict of [es, en]) {
        expect(dict.footer.links.workshops.length).toBeGreaterThan(0);
      }
    });

    /**
     * D5 y afirmaciones sin confirmar: ningun texto de la pagina, en ningun idioma, lleva
     * precio, moneda, ciudad, aforo ni plazo de respuesta.
     */
    it('should state no price, currency, city, group size or response time, in either language', () => {
      for (const dict of [es, en]) {
        for (const key of flatten(dict.workshops, '')) {
          const text = key
            .split('.')
            .reduce<unknown>(
              (node, part) => (node as Record<string, unknown>)[part],
              dict.workshops,
            ) as string;
          expect(text).withContext(key).not.toMatch(FORBIDDEN);
        }
      }
    });

    it('should bite: the forbidden pattern rejects a price', () => {
      for (const text of ['55 €', 'EUR 55', 'Madrid', '6-8 personas', 'hasta 25', 'en 24 h']) {
        expect(text).withContext(text).toMatch(FORBIDDEN);
      }
    });
  });
});
