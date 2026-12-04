import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { px, renderAt, waitForProjectStyles } from '../../testing/measure';
import { ShippingSection } from './shipping-section';

describe('ShippingSection', () => {
  let fixture: ComponentFixture<ShippingSection>;

  const el = () => fixture.nativeElement as HTMLElement;
  const wrapped = () => `<div class="mx-auto max-w-content px-10">${el().outerHTML}</div>`;
  const text = () => (el().textContent ?? '').replace(/\s+/g, ' ');
  // `\s` incluye el espacio duro que `Intl` pone entre la cifra y el simbolo del euro.
  const normalized = () => text();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShippingSection, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ShippingSection);
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el().remove());

  describe('content', () => {
    it('should show the mainland time, fee and free threshold from the data', () => {
      expect(normalized()).toContain('24 - 72 h');
      expect(normalized()).toContain('3,99 € (envío gratis en pedidos desde 45 €)');
    });

    it('should write the amounts in the format of the active language', async () => {
      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();

      expect(text()).toContain('€3.99 (free shipping on orders from €45)');
      expect(text()).not.toContain('3,99');
    });

    it('should name the four towns as free and say the place and time are agreed first', () => {
      expect(normalized()).toContain(
        'recogida en mano gratuita, acordando contigo el punto y el horario en Perales de Tajuña, Tielmes, Morata de Tajuña y Arganda del Rey.',
      );
      expect(normalized()).toContain('Se coordina antes');
      expect(normalized()).not.toMatch(/madrid/i);
    });

    it('should name the same four towns in English', async () => {
      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();

      expect(normalized()).toContain(
        'Free hand delivery or pick-up, at an agreed place and time in Perales de Tajuña, Tielmes, Morata de Tajuña, and Arganda del Rey.',
      );
      expect(normalized()).toContain('Arranged beforehand');
    });

    it('should paint in bold the towns it is given, and none when there are none', async () => {
      fixture.componentRef.setInput('towns', ['Alpha', 'Beta', 'Gamma']);
      await fixture.whenStable();

      const strong = el().querySelector('strong') as HTMLElement;
      expect(strong.textContent).toBe('Alpha, Beta y Gamma');
      expect(normalized()).toContain('el punto y el horario en Alpha, Beta y Gamma.');

      fixture.componentRef.setInput('towns', []);
      await fixture.whenStable();
      expect(el().querySelector('strong')).toBeNull();
      expect(normalized()).toContain('acordando contigo el punto y el horario.');
    });

    it('should tell custom pieces from the rest and mention the legal guarantee', () => {
      expect(normalized()).toContain('Las piezas personalizadas no admiten desistimiento.');
      expect(normalized()).toContain('14 días naturales desde la entrega');
      expect(normalized()).toContain('Un daño o un defecto queda cubierto por la garantía legal.');
    });

    it('should say the same in English', async () => {
      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();

      expect(text()).toContain('Personalised pieces cannot be withdrawn from.');
      expect(text()).toContain('14 calendar days from delivery');
      expect(text()).toContain('covered by the legal guarantee');
      expect(el().querySelector('a')?.textContent?.trim()).toBe('See shipping and returns');
    });

    it('should have one h2, three h3 and a single control: the policy link', () => {
      expect(el().querySelectorAll('h2').length).toBe(1);
      expect(el().querySelectorAll('h3').length).toBe(3);
      const controls = el().querySelectorAll('button, a, input, [role="dialog"], [tabindex]');
      expect(controls.length).toBe(1);
      expect(controls[0].getAttribute('href')).toBe('/envios-y-devoluciones');
      expect(controls[0].textContent?.trim()).toBe('Ver envíos y devoluciones');
      expect(controls[0].className).toContain('focus-visible:outline-on-primary');
      expect(normalized()).not.toMatch(/pdf|políticas completas/i);
    });

    it('should promise nothing the shop has not confirmed', () => {
      expect(normalized()).not.toMatch(/seguimiento|biodegrad|solución inmediata/i);
    });
  });

  describe('layout at 1280px', () => {
    it('should measure the section, the two cards and the returns row', async () => {
      const { doc, view, dispose } = await renderAt(wrapped(), 1280);

      try {
        const section = doc.querySelector('section') as HTMLElement;
        const sectionStyle = view.getComputedStyle(section);
        expect(section.getBoundingClientRect().width).toBe(1120);
        expect(sectionStyle.paddingLeft).toBe('48px');
        expect(sectionStyle.borderTopLeftRadius).toBe('16px');

        const inner = section.firstElementChild as HTMLElement;
        expect(inner.getBoundingClientRect().width).toBe(896);

        const grid = inner.querySelector('.grid') as HTMLElement;
        const cards = Array.from(grid.children) as HTMLElement[];
        expect(cards.length).toBe(2);
        for (const card of cards) {
          expect(card.getBoundingClientRect().width).toBe(436);
          expect(view.getComputedStyle(card).paddingLeft).toBe('24px');
          expect(view.getComputedStyle(card).borderTopLeftRadius).toBe('8px');
        }
        expect(view.getComputedStyle(grid).columnGap).toBe('24px');

        const row = grid.nextElementSibling as HTMLElement;
        const rowStyle = view.getComputedStyle(row);
        expect(rowStyle.paddingLeft).toBe('20px');
        expect(rowStyle.marginTop).toBe('24px');
        expect(rowStyle.flexDirection).toBe('row');
        const box = row.firstElementChild as HTMLElement;
        expect(box.getBoundingClientRect().width).toBe(40);
        expect(box.getBoundingClientRect().height).toBe(40);

        const figure = cards[0].querySelector('p') as HTMLElement;
        expect(view.getComputedStyle(figure).fontSize).toBe('32px');
        const footNote = cards[0].lastElementChild as HTMLElement;
        expect(view.getComputedStyle(footNote).paddingTop).toBe('12px');
        expect(view.getComputedStyle(footNote).fontSize).toBe('12px');
        expect(px(view.getComputedStyle(footNote).lineHeight)).toBeGreaterThan(12);
      } finally {
        dispose();
      }
    });

    it('should centre the header in a 576px column', async () => {
      const { doc, view, dispose } = await renderAt(wrapped(), 1280);

      try {
        const intro = doc.querySelector('h2')!.nextElementSibling as HTMLElement;
        expect(intro.getBoundingClientRect().width).toBe(576);
        expect(view.getComputedStyle(intro.parentElement!).textAlign).toBe('center');
        expect(view.getComputedStyle(doc.querySelector('h2')!).marginBottom).toBe('8px');
      } finally {
        dispose();
      }
    });
  });

  describe('the policy link', () => {
    for (const width of [320, 1280]) {
      it(`should be at least 44px tall and light on the dark section at ${width}px`, async () => {
        const { doc, view, dispose } = await renderAt(wrapped(), width);

        try {
          const link = doc.querySelector('a') as HTMLAnchorElement;
          expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
          expect(view.getComputedStyle(link).color).toBe('rgb(255, 255, 255)');
        } finally {
          dispose();
        }
      });
    }
  });

  describe('layout at 480px', () => {
    it('should stack the cards and the returns row without overflowing', async () => {
      const { doc, view, dispose } = await renderAt(wrapped(), 480);

      try {
        const grid = doc.querySelector('.grid') as HTMLElement;
        expect(view.getComputedStyle(grid).gridTemplateColumns.split(' ').length).toBe(1);
        expect(view.getComputedStyle(doc.querySelector('section')!).paddingLeft).toBe('32px');
        const row = grid.nextElementSibling as HTMLElement;
        expect(view.getComputedStyle(row).flexDirection).toBe('column');
        expect(doc.documentElement.scrollWidth).toBeLessThanOrEqual(480);
      } finally {
        dispose();
      }
    });
  });

  describe('layout at 800px', () => {
    it('should keep two cards and put the returns row in a line from sm', async () => {
      const { doc, view, dispose } = await renderAt(wrapped(), 800);

      try {
        const grid = doc.querySelector('.grid') as HTMLElement;
        expect(view.getComputedStyle(grid).gridTemplateColumns.split(' ').length).toBe(2);
        const row = grid.nextElementSibling as HTMLElement;
        expect(view.getComputedStyle(row).flexDirection).toBe('row');
      } finally {
        dispose();
      }
    });
  });
});
