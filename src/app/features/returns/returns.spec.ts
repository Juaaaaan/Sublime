import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import en from '../../../../public/i18n/en.json';
import es from '../../../../public/i18n/es.json';
import { routes } from '../../app.routes';
import {
  HAND_DELIVERY_TOWNS,
  SHIPPING_FEE_EUR,
  formatEuro,
} from '../../shared/consts/shipping/shipping.const';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import { renderAt, waitForProjectStyles } from '../health-care/testing/measure';
import { SELLER_DATA, SELLER_DATA_PENDING, SellerData } from './consts/seller.const';
import { Returns } from './returns';

const FILLED: SellerData = {
  legalName: 'Nombre De Prueba',
  taxId: '00000000T',
  address: 'Calle de prueba 1, 28000 Localidad',
  returnsEmail: 'devoluciones.de.una.direccion.muy.larga@ejemplo-de-prueba.test',
  returnShippingPaidBy: 'customer',
  damageNotice: { amount: 48, unit: 'hours' },
};

type Lang = 'es' | 'en';

describe('Returns', () => {
  let fixture: ComponentFixture<Returns>;

  const el = () => fixture.nativeElement as HTMLElement;
  /** `\s` incluye el espacio duro que `Intl` pone entre la cifra y el simbolo del euro. */
  const flat = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim();
  const text = () => flat(el().textContent);
  const section = (id: string) => flat(el().querySelector(`[data-section="${id}"]`)?.textContent);
  const pending = () => Array.from(el().querySelectorAll('[data-pending]'));
  const inMain = () => `<main class="pt-header">${el().outerHTML}</main>`;

  async function mount(data?: SellerData) {
    TestBed.configureTestingModule({
      imports: [Returns, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        ...(data ? [{ provide: SELLER_DATA, useValue: data }] : []),
      ],
    });
    TestBed.inject(TranslocoService).setActiveLang('es');
    fixture = TestBed.createComponent(Returns);
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  }

  async function use(lang: Lang) {
    TestBed.inject(TranslocoService).setActiveLang(lang);
    await fixture.whenStable();
  }

  afterEach(() => {
    TestBed.inject(TranslocoService).setActiveLang('es');
    el().remove();
  });

  describe('with no data filled in', () => {
    beforeEach(() => mount());

    describe('page', () => {
      it('should have a single h1 and one h2 per section, skipping no level', () => {
        const headings = Array.from(el().querySelectorAll('h1, h2, h3, h4, h5, h6'));
        const levels = headings.map((h) => Number(h.tagName[1]));

        expect(el().querySelectorAll('h1').length).toBe(1);
        expect(flat(el().querySelector('h1')?.textContent)).toBe('Envíos y devoluciones');
        expect(Array.from(el().querySelectorAll('h2'), (h) => flat(h.textContent))).toEqual([
          'Quién vende',
          'Envíos',
          'Derecho de desistimiento',
          'Piezas personalizadas',
          'Daños en el transporte y garantía legal',
        ]);
        levels.slice(1).forEach((level, i) => expect(level - levels[i]).toBeLessThanOrEqual(1));
      });

      it('should be routed with its own title and description in both languages', () => {
        const route = routes[0].children?.find((r) => r.path === 'envios-y-devoluciones');

        expect(route?.data?.['seo']).toBe('returns');
        for (const dictionary of [es, en]) {
          expect(dictionary.seo.returns.title).toContain('| Sublime');
          expect(dictionary.seo.returns.description.length).toBeGreaterThan(40);
        }
        expect(es.seo.returns.title).not.toBe(en.seo.returns.title);
      });

      it('should lazy load this component', async () => {
        const route = routes[0].children?.find((r) => r.path === 'envios-y-devoluciones');

        expect(await route?.loadComponent?.()).toBe(Returns);
      });

      it('should follow the language, pending markers included', async () => {
        await use('en');

        expect(flat(el().querySelector('h1')?.textContent)).toBe('Shipping and returns');
        expect(pending().map((p) => flat(p.textContent))).toEqual(Array(6).fill('To be completed'));
        const prose = HAND_DELIVERY_TOWNS.reduce((t, town) => t.replace(town, ''), text());
        expect(prose).not.toMatch(/[áéíóúñ¿¡]|\b(para|con|los|las|una|del|pieza|envío|sin)\b/i);
      });
    });

    describe('missing data', () => {
      it('should show the six items as pending, with no mail link', () => {
        expect(pending().map((p) => flat(p.textContent))).toEqual(
          Array(6).fill('Pendiente de rellenar'),
        );
        expect(el().querySelector('a[href^="mailto:"]')).toBeNull();
        expect(text()).not.toContain('@');
      });
    });

    describe('shipping', () => {
      it('should take the fee, threshold and towns from the shop data', () => {
        expect(section('shipping')).toContain(flat(formatEuro(SHIPPING_FEE_EUR, 'es')));
        expect(section('shipping')).toContain('3,99 €');
        expect(section('shipping')).toContain('desde 45 €');
        expect(section('shipping')).toContain(
          'Perales de Tajuña, Tielmes, Morata de Tajuña y Arganda del Rey',
        );
      });

      it('should format them for English', async () => {
        await use('en');

        expect(section('shipping')).toContain('€3.99');
        expect(section('shipping')).toContain('from €45');
        expect(section('shipping')).toContain(
          'Perales de Tajuña, Tielmes, Morata de Tajuña, and Arganda del Rey',
        );
      });

      it('should keep figures and towns out of the translated text', () => {
        for (const dictionary of [es, en]) {
          const copy = JSON.stringify(dictionary.returns.shipping);

          expect(copy).not.toMatch(/3[.,]99|45/);
          for (const town of HAND_DELIVERY_TOWNS) expect(copy).not.toContain(town);
        }
      });
    });

    describe('withdrawal', () => {
      it('should tell personalised pieces from the rest, made-to-order ones included', () => {
        const copy = section('withdrawal');

        expect(copy).toContain('piezas no personalizadas');
        expect(copy).toContain('se fabriquen después de tu pedido sin cambios');
        expect(copy).toContain('14 días naturales desde que las recibes, sin dar motivos');
        expect(copy).toContain(
          'según tus especificaciones o claramente personalizadas quedan excluidas',
        );
      });

      it('should offer a model form as a list of fields, not a form', () => {
        const fields = Array.from(el().querySelectorAll('[data-model-form] li'), (li) =>
          flat(li.textContent),
        );

        expect(fields.length).toBe(7);
        expect(fields[0]).toContain('A la atención de');
        expect(fields[1]).toContain('desisto de mi contrato');
        expect(fields[2]).toContain('Pedidas el');
        expect(fields[2]).toContain('recibidas el');
        expect(fields[3]).toContain('Nombre');
        expect(fields[4]).toContain('Dirección');
        expect(fields[5]).toContain('Fecha');
        expect(fields[6]).toContain('solo si lo presentas en papel');
        expect(el().querySelector('form, input, textarea, select, button')).toBeNull();
      });

      it('should accept any clear statement and link to contact while the email is pending', async () => {
        const link = el().querySelector(
          '[data-section="withdrawal"] a[href="/contacto"]',
        ) as HTMLAnchorElement;

        expect(section('withdrawal')).toContain('declaración inequívoca');
        expect(link).not.toBeNull();
        expect(link.className).toContain('focus-visible:outline-2');
        expect(el().querySelectorAll('a').length).toBe(2);

        // En un iframe recien escrito: en la ventana del test, `transition-all` puede pillar el
        // padding del boton a medio camino.
        const { doc, dispose } = await renderAt(inMain(), 390);
        try {
          const box = doc.querySelector('a[href="/contacto"]')!.getBoundingClientRect();
          expect(box.height).toBeGreaterThanOrEqual(44);
        } finally {
          dispose();
        }
      });

      it('should say that WhatsApp still needs sending, with no confirmation from the shop', () => {
        const copy = section('withdrawal');

        expect(copy).toContain('abre WhatsApp con tu mensaje ya escrito');
        expect(copy).toContain('tienes que pulsar enviar allí antes de que terminen los 14 días');
        expect(copy).toContain('Di en el mensaje que desistes y de qué pedido o pieza');
        expect(copy).toContain('Si en «Quién vende» figura un correo para devoluciones');
        expect(copy).toContain('cuenta desde que lo envías y no necesita nuestra confirmación');
      });

      it('should say the same in English', async () => {
        await use('en');
        const copy = section('withdrawal');

        expect(copy).toContain('opens WhatsApp with your message already written');
        expect(copy).toContain('press send there before the 14 days are over');
        expect(copy).toContain('that you are withdrawing and for which order or piece');
        expect(copy).toContain('If an email for returns is shown under “Who is selling”');
        expect(copy).toContain('counts from when you send it and does not need our confirmation');
      });

      it('should explain the return, the refund and the loss of value', () => {
        const copy = section('withdrawal');

        expect(copy).toContain('en los 14 días naturales siguientes a tu aviso');
        expect(copy).toContain(
          'a la dirección que figura en «Quién vende», salvo que acordemos otra',
        );
        expect(copy).toContain('incluido el envío ordinario de ida');
        expect(copy).toContain('en un máximo de 14 días naturales desde tu aviso');
        expect(copy).toContain('hasta recibir las piezas o una prueba de que las has enviado');
        expect(copy).toContain('mismo medio de pago');
        expect(copy).toContain('sin ningún coste');
        expect(copy).toContain('mayor que la necesaria para examinarlas');
      });
    });

    describe('damage and guarantee', () => {
      it('should ask for notice with photos and keep the legal guarantee in the same section', () => {
        const copy = section('damage');

        expect(copy).toContain('avísanos desde la página de contacto, con fotografías');
        expect(copy).toContain('Te pedimos que lo hagas dentro del plazo que se indica abajo');
        expect(copy).toContain('que cuenta desde que recibes el paquete');
        expect(copy).toContain(
          'No avisar en ese plazo no te quita la garantía legal de conformidad de tres años',
        );
        expect(copy.indexOf('Te pedimos')).toBeLessThan(copy.indexOf('No avisar en ese plazo'));
        expect(copy).toContain('dañada o defectuosa nunca corren por tu cuenta');
      });

      it('should link to contact with a 44px target', async () => {
        const selector = '[data-section="damage"] a[href="/contacto"]';
        const { doc, dispose } = await renderAt(inMain(), 390);

        try {
          const link = doc.querySelector(selector)!;
          expect(link.className).toContain('focus-visible:outline-2');
          expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
        } finally {
          dispose();
        }
      });

      it('should keep customised pieces under the legal guarantee', () => {
        expect(section('custom')).toContain('no admiten desistimiento');
        expect(section('custom')).toContain('garantía legal de conformidad');
      });
    });

    it('should say in English where to send pieces back and when the notice period starts', async () => {
      await use('en');

      expect(section('withdrawal')).toContain(
        'to the address shown under “Who is selling”, unless we agree on another one',
      );
      expect(section('damage')).toContain('which counts from when you receive the parcel');
    });

    it('should say in English how to report damage while the data is pending', async () => {
      await use('en');
      const copy = section('damage');

      expect(copy).toContain('let us know from the contact page, with photos of the damage');
      expect(copy).toContain('which you can attach in the WhatsApp conversation');
      expect(copy).toContain('within the period shown below');
      expect(copy).toContain('Period for reporting damage To be completed');
    });

    describe('no unconfirmed claims', () => {
      const FORBIDDEN: [string, RegExp][] = [
        ['delivery time', /\bhoras\b|\bhours\b|\d\s*h\b|plazo de entrega|delivery time/i],
        ['repair or replacement', /repar|reposici|reemplaz|sustitu|repair|replace/i],
        ['tracking', /seguimiento|tracking/i],
        ['packaging', /embalaje|empaquet|envoltorio|packag|wrapping|biodegrad|ecol[oó]g/i],
        ['download', /descarg|download|pdf/i],
        ['first-person biography', /\bmi taller\b|\bmis piezas\b|my workshop|my pieces/i],
        ['basket wording', /carrito/i],
      ];

      for (const lang of ['es', 'en'] as const) {
        it(`should make no promise and offer no download in ${lang}`, async () => {
          await use(lang);

          for (const [name, pattern] of FORBIDDEN) {
            expect(text()).withContext(`${lang}: ${name}`).not.toMatch(pattern);
          }
          expect(el().querySelector('[download]')).toBeNull();
        });
      }
    });
  });

  describe('with the data filled in', () => {
    beforeEach(() => mount(FILLED));

    it('should show every item instead of the marker, the email as a mail link', () => {
      expect(pending().length).toBe(0);
      expect(section('seller')).toContain('Nombre De Prueba');
      expect(section('seller')).toContain('00000000T');
      expect(section('seller')).toContain('Calle de prueba 1, 28000 Localidad');
      const mail = el().querySelector('a[href^="mailto:"]') as HTMLAnchorElement;
      expect(mail.getAttribute('href')).toBe(`mailto:${FILLED.returnsEmail}`);
      expect(mail.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
      expect(flat(el().querySelector('[data-payer]')?.textContent)).toBe('Los pagas tú.');
      expect(flat(el().querySelector('[data-notice]')?.textContent)).toBe('48 horas');
    });

    it('should keep both ways of getting in touch readable once email and period exist', async () => {
      for (const [lang, email, period] of [
        ['es', 'Si en «Quién vende» figura un correo', 'Plazo para avisar de un daño 48 horas'],
        ['en', 'If an email for returns is shown', 'Period for reporting damage 48 hours'],
      ] as const) {
        await use(lang);

        expect(section('withdrawal')).toContain(email);
        expect(section('seller')).toContain(FILLED.returnsEmail!);
        expect(section('damage')).toContain(period);
        for (const id of ['withdrawal', 'damage']) {
          expect(el().querySelector(`[data-section="${id}"] a[href="/contacto"]`)).not.toBeNull();
        }
      }
    });

    it('should translate the payer and the notice, never the seller data', async () => {
      await use('en');

      expect(flat(el().querySelector('[data-payer]')?.textContent)).toBe('You pay for it.');
      expect(flat(el().querySelector('[data-notice]')?.textContent)).toBe('48 hours');
      expect(section('seller')).toContain('Calle de prueba 1, 28000 Localidad');
    });
  });

  describe('when the shop pays and the notice is in days', () => {
    beforeEach(() =>
      mount({
        ...SELLER_DATA_PENDING,
        returnShippingPaidBy: 'shop',
        damageNotice: { amount: 1, unit: 'days' },
      }),
    );

    it('should say so and leave the rest pending', () => {
      expect(flat(el().querySelector('[data-payer]')?.textContent)).toBe('Los paga la tienda.');
      expect(flat(el().querySelector('[data-notice]')?.textContent)).toBe('1 día');
      expect(pending().length).toBe(4);
    });
  });

  describe('narrow screens and contrast', () => {
    const rgb = (color: string) => color.match(/[\d.]+/g)!.map(Number);
    const luminance = (color: string) => {
      const [r, g, b] = rgb(color)
        .slice(0, 3)
        .map((c) => c / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    for (const [name, data] of [
      ['empty', undefined],
      ['filled', FILLED],
    ] as const) {
      for (const lang of ['es', 'en'] as const) {
        for (const width of [320, 390]) {
          it(`should not overflow at ${width}px, ${name}, ${lang}`, async () => {
            await mount(data);
            await use(lang);
            const { doc, dispose } = await renderAt(inMain(), width);

            try {
              expect(doc.documentElement.scrollWidth).toBeLessThanOrEqual(width);
            } finally {
              dispose();
            }
          });
        }
      }

      it(`should keep all text at 4.5:1 or more, ${name}`, async () => {
        await mount(data);
        const { doc, view, dispose } = await renderAt(inMain(), 1280);

        try {
          const background = (node: Element | null): string => {
            if (!node) return 'rgb(255, 255, 255)';
            const color = view.getComputedStyle(node).backgroundColor;
            return rgb(color)[3] === 0 ? background(node.parentElement) : color;
          };
          const written = Array.from(doc.querySelectorAll('main *')).filter((node) =>
            Array.from(node.childNodes).some((c) => c.nodeType === 3 && c.textContent?.trim()),
          );

          expect(written.length).toBeGreaterThan(30);
          for (const node of written) {
            const [low, high] = [
              luminance(view.getComputedStyle(node).color),
              luminance(background(node)),
            ].sort((a, b) => a - b);
            expect((high + 0.05) / (low + 0.05))
              .withContext(node.textContent ?? '')
              .toBeGreaterThanOrEqual(4.5);
          }
        } finally {
          dispose();
        }
      });
    }
  });
});
