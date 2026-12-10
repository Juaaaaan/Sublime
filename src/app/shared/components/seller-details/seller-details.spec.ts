import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { SELLER_DATA, SELLER_DATA_PENDING } from '../../../features/returns/consts/seller.const';
import { TRANSLOCO_CONST_CONFIG } from '../../consts/translations/transloco.const';
import { SellerDetails } from './seller-details';

describe('SellerDetails', () => {
  function mount(data = SELLER_DATA_PENDING) {
    TestBed.configureTestingModule({
      imports: [SellerDetails, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), { provide: SELLER_DATA, useValue: data }],
    });
    TestBed.inject(TranslocoService).setActiveLang('es');
    const fixture = TestBed.createComponent(SellerDetails);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should show three pending markers with the default data', () => {
    const el = mount();
    const marks = el.querySelectorAll('[data-pending]');
    expect(marks.length).toBe(3);
    expect(marks[0].textContent?.trim()).toBe('Pendiente de rellenar');
  });

  it('should show the values when the token is overridden', () => {
    const el = mount({
      ...SELLER_DATA_PENDING,
      legalName: 'Nombre De Prueba',
      taxId: '00000000T',
      address: 'Calle de prueba 1',
    });
    expect(el.querySelectorAll('[data-pending]').length).toBe(0);
    const text = el.textContent ?? '';
    expect(text).toContain('Nombre De Prueba');
    expect(text).toContain('00000000T');
    expect(text).toContain('Calle de prueba 1');
  });

  it('should render a dl with a dt and a dd per item and the translated labels', () => {
    const el = mount();
    expect(el.querySelectorAll('dl').length).toBe(1);
    const dts = Array.from(el.querySelectorAll('dt')).map((n) => n.textContent?.trim());
    expect(dts).toEqual(['Razón social', 'NIF', 'Dirección']);
    expect(el.querySelectorAll('dd').length).toBe(3);
  });

  it('should hold no fixed text in the template', () => {
    const el = mount();
    const raw = Array.from(el.querySelectorAll('dd, dt'))
      .map((n) => n.textContent ?? '')
      .join('');
    expect(raw).not.toContain('legal.');
  });
});
