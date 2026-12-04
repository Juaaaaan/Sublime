import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTransloco, Translation, TranslocoLoader } from '@jsverse/transloco';
import { Observable, Subject } from 'rxjs';

import es from '../../../../../../public/i18n/es.json';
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
