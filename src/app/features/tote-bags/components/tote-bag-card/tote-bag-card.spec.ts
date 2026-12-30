import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { ToteBag } from '../../../../shared/models/totes/tote-bag.model';
import { ToteBagCard } from './tote-bag-card';

const BAG: ToteBag = {
  id: 'x',
  name: 'Nombre',
  description: 'Descripcion',
  price: 13.95,
  badge: 'dtf',
};

describe('ToteBagCard', () => {
  let fixture: ComponentFixture<ToteBagCard>;
  const el = () => fixture.nativeElement as HTMLElement;

  function render(bag: ToteBag): void {
    fixture = TestBed.createComponent(ToteBagCard);
    fixture.componentRef.setInput('bag', bag);
    fixture.detectChanges();
  }

  beforeEach(() => {
    registerLocaleData(localeEs);
    TestBed.configureTestingModule({
      imports: [ToteBagCard, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection()],
    });
  });

  it('should show name, description and the price in Spanish format', () => {
    render(BAG);
    expect(el().querySelector('h3')!.textContent).toContain('Nombre');
    expect(el().textContent).toContain('Descripcion');
    expect(el().textContent).toMatch(/13,95\s€/);
  });

  it('should show the badge when the bag has one', () => {
    render(BAG);
    expect(el().textContent).toContain('Estampado DTF');
  });

  it('should not paint an empty badge when the bag has none', () => {
    render({ ...BAG, badge: undefined });
    expect(el().querySelector('.left-4')).toBeNull();
  });

  it('should show the missing-photo box and no img without a photo', () => {
    render(BAG);
    expect(el().querySelector('img')).toBeNull();
    expect(el().textContent).toContain('Foto próxima');
  });

  it('should paint the photo with NgOptimizedImage and its own alt', () => {
    render({ ...BAG, image: { src: 'images/tote-bags/a.png', width: 800, height: 800 } });
    const img = el().querySelector('img')!;
    expect(img.getAttribute('src')).toContain('images/tote-bags/a.png');
    expect(img.getAttribute('alt')).toBe('Tote bag «Nombre»');
    expect(el().textContent).not.toContain('Foto próxima');
  });

  it('should load the photo lazily unless the card has priority', () => {
    const image = { src: 'images/tote-bags/a.png', width: 800, height: 800 };
    render({ ...BAG, image });
    expect(el().querySelector('img')!.getAttribute('loading')).toBe('lazy');

    fixture = TestBed.createComponent(ToteBagCard);
    fixture.componentRef.setInput('bag', { ...BAG, image });
    fixture.componentRef.setInput('priority', true);
    fixture.detectChanges();
    const img = el().querySelector('img')!;
    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.getAttribute('fetchpriority')).toBe('high');
  });

  it('should offer only the add button, naming the bag, and ask to add it', () => {
    render(BAG);
    let asked = 0;
    fixture.componentInstance.addToCart.subscribe(() => asked++);

    const controls = el().querySelectorAll<HTMLElement>('a, button, [tabindex]');
    expect(controls.length).toBe(1);
    expect(controls[0].textContent).toContain('Añadir a la cesta');
    expect(controls[0].textContent).toContain(': Nombre');
    controls[0].click();
    expect(asked).toBe(1);
    expect(el().querySelector('article')!.className).not.toContain('cursor-pointer');
  });

  it('should mark the placeholder name and description as Spanish, in both interface languages', async () => {
    render(BAG);
    expect(el().querySelector('h3')!.closest('[lang]')!.getAttribute('lang')).toBe('es');
    expect(el().querySelector('h3')!.getAttribute('lang')).toBe('es');
    expect(el().querySelector('h3 + p')!.getAttribute('lang')).toBe('es');

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el().querySelector('h3')!.getAttribute('lang')).toBe('es');
    expect(el().querySelector('h3 + p')!.getAttribute('lang')).toBe('es');
  });
});
