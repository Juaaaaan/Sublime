import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { Talleres } from './talleres';
import { routes } from '../../app.routes';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import en from '../../../../public/i18n/en.json';
import es from '../../../../public/i18n/es.json';

describe('Talleres', () => {
  let fixture: ComponentFixture<Talleres>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Talleres, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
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
      const bullets = el.querySelectorAll('header ul [aria-hidden="true"]');
      expect(bullets.length).toBe(2);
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
});
