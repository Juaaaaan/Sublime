import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  provideTransloco,
  Translation,
  TranslocoLoader,
  TranslocoService,
  TranslocoTestingModule,
} from '@jsverse/transloco';
import { Observable, Subject } from 'rxjs';

import es from '../../../../../../public/i18n/es.json';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { renderAt } from '../../../health-care/testing/measure';
import { CartOrder } from './cart-order';

describe('CartOrder when the language file arrives late', () => {
  let fixture: ComponentFixture<CartOrder>;
  const el = () => fixture.nativeElement as HTMLElement;
  const preview = () => el().querySelector('[data-testid="message-preview"]')!.textContent ?? '';
  const link = () => el().querySelector<HTMLAnchorElement>('[data-testid="order-link"]');

  it('should write no order and no raw key until the texts are there', async () => {
    const file = new Subject<Translation>();
    class LateLoader implements TranslocoLoader {
      getTranslation(): Observable<Translation> {
        return file;
      }
    }
    TestBed.configureTestingModule({
      imports: [CartOrder],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideTransloco({
          config: {
            availableLangs: ['es'],
            defaultLang: 'es',
            missingHandler: { logMissingKey: false },
          },
          loader: LateLoader,
        }),
      ],
    });
    fixture = TestBed.createComponent(CartOrder);
    fixture.componentRef.setInput('items', []);
    fixture.componentRef.setInput('method', 'hand');
    fixture.componentRef.setInput('subtotal', 20);
    fixture.componentRef.setInput('cost', 0);
    fixture.componentRef.setInput('total', 20);
    fixture.detectChanges();

    expect(preview()).toBe('');
    expect(link()).toBeNull();

    file.next(es as unknown as Translation);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(preview()).toContain('Entrega: Entrega en mano');
    expect(preview()).toContain('Envío: Gratis');
    expect(link()).not.toBeNull();
  });
});

describe('CartOrder returns summary', () => {
  let fixture: ComponentFixture<CartOrder>;
  const el = () => fixture.nativeElement as HTMLElement;
  const summary = () => el().querySelector('[aria-labelledby="cart-returns-title"]') as HTMLElement;
  const link = () => summary().querySelector('a') as HTMLAnchorElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [CartOrder, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
    TestBed.inject(TranslocoService).setActiveLang('es');
    fixture = TestBed.createComponent(CartOrder);
    fixture.componentRef.setInput('items', []);
    fixture.componentRef.setInput('method', 'hand');
    fixture.componentRef.setInput('subtotal', 20);
    fixture.componentRef.setInput('cost', 0);
    fixture.componentRef.setInput('total', 20);
    await fixture.whenStable();
  });

  afterEach(() => TestBed.inject(TranslocoService).setActiveLang('es'));

  it('should summarise the returns rule and link the policy', () => {
    expect(summary().textContent).toContain('Las piezas personalizadas no admiten desistimiento.');
    expect(summary().textContent).toContain('14 días naturales desde la entrega');
    expect(summary().textContent).toContain('garantía legal');
    expect(link().getAttribute('href')).toBe('/envios-y-devoluciones');
    expect(link().textContent?.trim()).toBe('Ver envíos y devoluciones');
    expect(link().className).toContain('focus-visible:outline-primary');
  });

  it('should translate the link', async () => {
    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();

    expect(link().textContent?.trim()).toBe('See shipping and returns');
  });

  it('should give the link a 44px target', async () => {
    const { doc, dispose } = await renderAt(el().innerHTML, 390);

    try {
      const box = doc.querySelector('a[href="/envios-y-devoluciones"]')!.getBoundingClientRect();
      expect(box.height).toBeGreaterThanOrEqual(44);
    } finally {
      dispose();
    }
  });
});
