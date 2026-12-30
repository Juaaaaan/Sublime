import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { routes } from '../../app.routes';
import { CartService } from '../../core/services/cart/cart.service';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import { TOTE_BAGS } from '../../shared/consts/totes/tote-bags.const';
import { ToteBags } from './tote-bags';

describe('ToteBags', () => {
  let fixture: ComponentFixture<ToteBags>;
  const el = () => fixture.nativeElement as HTMLElement;

  afterEach(() => localStorage.clear());

  beforeEach(async () => {
    localStorage.clear();
    registerLocaleData(localeEs);
    await TestBed.configureTestingModule({
      imports: [ToteBags, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ToteBags);
    fixture.detectChanges();
  });

  // Requirement: The page has a single top-level heading
  it('should have one h1, one h2 and one h3 per bag', () => {
    expect(el().querySelectorAll('h1').length).toBe(1);
    expect(el().querySelectorAll('h2').length).toBe(1);
    expect(el().querySelectorAll('h3').length).toBe(TOTE_BAGS.length);
    expect(el().querySelectorAll('h3').length).toBe(4);
  });

  it('should render the intro paragraph after the title', () => {
    expect(el().querySelector('h1')!.textContent).toContain('Tote bags');
    expect(el().querySelector('h1 + p')!.textContent!.trim().length).toBeGreaterThan(0);
  });

  it('should lay the cards out in a grid of 1 column, 2 from md and 4 from xl', () => {
    const grid = el().querySelector('app-tote-bag-card')!.parentElement!;
    expect(grid.className).toContain('grid-cols-1');
    expect(grid.className).toContain('md:grid-cols-2');
    expect(grid.className).toContain('xl:grid-cols-4');
  });

  // Requirement: Real designs are shown with their mockup
  it('should show the four mockups with translated alt and no missing-photo box', async () => {
    const images = () => Array.from(el().querySelectorAll('img'));
    const alts = () => images().map((img) => img.getAttribute('alt'));
    const missing = () => el().textContent!.match(/Foto próxima|Photo coming soon/g)?.length;

    expect(images().length).toBe(4);
    expect(missing()).toBeUndefined();
    // Las cuatro estan en la primera fila, que carga con prioridad.
    expect(images().map((img) => img.getAttribute('loading'))).toEqual([
      'eager',
      'eager',
      'eager',
      'eager',
    ]);
    expect(alts()).toEqual([
      'Tote bag «Ho-Ho-Hogwarts»',
      'Tote bag «Tarde, pero yendo»',
      'Tote bag «More amor por favor»',
      'Tote bag «Madri-Z»',
    ]);

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(alts()).toEqual([
      'Tote bag "Ho-Ho-Hogwarts"',
      'Tote bag "Tarde, pero yendo"',
      'Tote bag "More amor por favor"',
      'Tote bag "Madri-Z"',
    ]);
  });

  // Requirement: The page does not promise what it cannot do
  it('should not claim availability or certification', () => {
    expect(el().textContent!.toLowerCase()).not.toMatch(
      /stock|disponible|org[aá]nic|natural|ver todas/,
    );
  });

  // Requirement: A tote bag can be added to the cart
  it('should add the bag to the cart and say so', async () => {
    const cart = TestBed.inject(CartService);
    const buttons = el().querySelectorAll<HTMLButtonElement>('app-tote-bag-card button');
    expect(buttons.length).toBe(4);

    buttons[3].click();
    buttons[3].click();
    await fixture.whenStable();

    expect(cart.items().map((i) => [i.product.id, i.product.name, i.quantity])).toEqual([
      ['tote-madri-z', 'Tote bag Madri-Z', 2],
    ]);
    expect(cart.total()).toBe(27.9);
    expect(el().querySelector('app-cart-notice')!.textContent).toContain('Tote bag Madri-Z');
    expect(el().querySelector('app-cart-notice a')!.getAttribute('href')).toBe('/carrito');
  });

  // Requirement: Text is translated and readable
  it('should switch the title, intro and section heading to English', async () => {
    const before = el().textContent;
    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el().querySelector('h2')!.textContent).toContain('Our tote bags');
    expect(el().querySelector('h1 + p')!.textContent).toContain('Cotton bags');
    expect(el().textContent).not.toBe(before);
  });

  // Requirement: The tote bags page exists and is reachable
  it('should declare the tote-bags route with its own SEO key, and no longer fall to the wildcard', async () => {
    const children = routes[0].children!;
    const route = children.find((r) => r.path === 'tote-bags')!;
    expect(route).toBeTruthy();
    expect(route.data).toEqual({ seo: 'toteBags' });
    expect((await (route.loadComponent as () => Promise<unknown>)()) as unknown).toBe(ToteBags);
  });
});
