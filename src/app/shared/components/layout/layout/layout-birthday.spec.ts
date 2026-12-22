import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { PromotionsService } from '../../../../core/services/promotions/promotions.service';
import { CLOCK } from '../../../consts/promotions/promotions.const';
import { TRANSLOCO_CONST_CONFIG } from '../../../consts/translations/transloco.const';
import { NavbarComponent } from '../navbar/navbar';
import { LayoutComponent } from './layout';

@Component({ template: '' })
class Page {}

const BIRTHDAY = '2027-01-27T11:00:00Z';
const ORDINARY_DAY = '2027-01-28T11:00:00Z';

describe('LayoutComponent birthday notices', () => {
  async function mount(instant = BIRTHDAY, url = '/', lang = 'es') {
    TestBed.configureTestingModule({
      imports: [LayoutComponent, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: '', component: Page },
          { path: 'contacto', component: Page },
          { path: 'carrito', component: Page },
        ]),
        { provide: CLOCK, useValue: () => new Date(instant) },
      ],
    });
    TestBed.inject(TranslocoService).setActiveLang(lang);
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    const fixture = TestBed.createComponent(LayoutComponent);
    const el: HTMLElement = fixture.nativeElement;
    // Fuera del documento no hay `showModal()` ni foco. TestBed lo quita al acabar cada caso.
    document.body.appendChild(el);

    /** Las cargas diferidas necesitan alguna vuelta mas que `whenStable`. */
    const settle = async () => {
      for (let i = 0; i < 4; i++) {
        TestBed.tick();
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve));
      }
    };
    await settle();

    const bar = () => el.querySelector('app-birthday-bar');
    const dialog = () => el.querySelector<HTMLDialogElement>('dialog[data-birthday-popup]');
    const go = async (to: string) => {
      await router.navigateByUrl(to);
      await settle();
    };
    return { fixture, el, router, settle, bar, dialog, go };
  }

  it('should show nothing on an ordinary day', async () => {
    const { bar, dialog } = await mount(ORDINARY_DAY);
    expect(bar()).toBeNull();
    expect(dialog()).toBeNull();
  });

  it('should show the bar first in main and the pop-up as a modal on the birthday', async () => {
    const { el, bar, dialog } = await mount();

    expect(el.querySelector('main')!.firstElementChild).toBe(bar());
    expect(bar()!.textContent).toContain('con un 7 % de descuento');
    expect(bar()!.textContent).toContain('CUMPLESUBLIME');
    expect(bar()!.querySelector('a')!.getAttribute('href')).toBe('/carrito');

    expect(dialog()!.open).toBeTrue();
    expect(dialog()!.matches(':modal')).toBeTrue();
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    expect(dialog()!.textContent).toContain('Celebra conmigo con un 7 % de descuento');
    const described = dialog()!.querySelector(`#${dialog()!.getAttribute('aria-describedby')}`)!;
    expect(described.textContent!.trim()).toBe(
      'Solo hoy, 27 de enero. Se aplica a las piezas, no al envío.',
    );
  });

  it('should be written in English', async () => {
    const { el, bar, dialog } = await mount(BIRTHDAY, '/', 'en');
    expect(bar()!.textContent).toContain('Celebrate my birthday');
    expect(dialog()!.textContent).toContain('Keep browsing');
    expect(el.textContent).not.toContain('birthday.');
  });

  const closers: [string, (dialog: HTMLDialogElement) => void][] = [
    ['the close button', (d) => d.querySelector<HTMLElement>('[data-testid="close"]')!.click()],
    [
      'keep browsing',
      (d) => d.querySelector<HTMLElement>('[data-testid="continue"] button')!.click(),
    ],
    ['Escape', (d) => d.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))],
    ['the native cancel', (d) => d.dispatchEvent(new Event('cancel', { cancelable: true }))],
    ['the backdrop', (d) => d.click()],
  ];

  for (const [name, close] of closers) {
    it(`should close with ${name} and not reappear, keeping the bar`, async () => {
      const { bar, dialog, go, settle } = await mount();
      const closed = spyOn(dialog()!, 'close').and.callThrough();

      close(dialog()!);
      await settle();
      expect(closed).toHaveBeenCalled();
      expect(dialog()).toBeNull();

      await go('/contacto');
      expect(dialog()).toBeNull();
      expect(bar()).not.toBeNull();
    });
  }

  it('should stay open on a click inside its content', async () => {
    const { dialog, settle } = await mount();
    dialog()!.querySelector('h2')!.click();
    await settle();
    expect(dialog()!.open).toBeTrue();
  });

  it('should give the focus back to where it was', async () => {
    const { fixture, el, dialog, settle } = await mount(ORDINARY_DAY);
    const opener = el.querySelector<HTMLElement>('main')!;
    opener.tabIndex = -1;
    opener.focus();

    const promotions = TestBed.inject(PromotionsService);
    Object.assign(promotions, { clock: () => new Date(BIRTHDAY) });
    promotions.refresh();
    await settle();
    expect(dialog()!.contains(document.activeElement)).toBeTrue();

    dialog()!.querySelector<HTMLElement>('[data-testid="close"]')!.click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(opener);
  });

  it('should apply the coupon and go to the cart', async () => {
    const { router, dialog, settle } = await mount();

    dialog()!.querySelector<HTMLAnchorElement>('[data-testid="apply"]')!.click();
    await settle();

    expect(router.url).toBe('/carrito');
    expect(TestBed.inject(PromotionsService).coupon()?.code).toBe('CUMPLESUBLIME');
    expect(dialog()).toBeNull();
  });

  it('should not open on the cart page, only the bar', async () => {
    const { bar, dialog, go } = await mount(BIRTHDAY, '/carrito');
    expect(bar()).not.toBeNull();
    expect(dialog()).toBeNull();

    await go('/contacto');
    expect(dialog()).not.toBeNull();
  });

  it('should not open while the drawer or the menu are open', async () => {
    const { fixture, dialog, settle } = await mount(ORDINARY_DAY);
    const layout = fixture.componentInstance;
    const navbar = fixture.debugElement.query(By.directive(NavbarComponent))
      .componentInstance as NavbarComponent;
    layout.openCart();
    navbar.toggleMenu();

    const promotions = TestBed.inject(PromotionsService);
    Object.assign(promotions, { clock: () => new Date(BIRTHDAY) });
    promotions.refresh();
    await settle();
    expect(dialog()).toBeNull();

    navbar.closeMenu();
    await settle();
    expect(dialog()).toBeNull();

    layout.cartOpen.set(false);
    await settle();
    expect(dialog()).not.toBeNull();
  });

  /** Cambia el reloj con la pagina abierta, como al pasar la medianoche o al pedir. */
  const clockTo = async (instant: string, settle: () => Promise<void>) => {
    const promotions = TestBed.inject(PromotionsService);
    Object.assign(promotions, { clock: () => new Date(instant) });
    promotions.refresh();
    await settle();
  };

  it('should write every pop-up text in English', async () => {
    const { dialog } = await mount(BIRTHDAY, '/', 'en');
    const text = dialog()!.textContent!.replace(/\s+/g, ' ');

    for (const phrase of [
      '27 January · Birthday special',
      'Celebrate with me with 7% off',
      'Today only, 27 January. It applies to the pieces, not to shipping.',
      'Copy CUMPLESUBLIME',
      'Apply in the cart',
      'Keep browsing',
    ]) {
      expect(text).toContain(phrase);
    }
    expect(dialog()!.querySelector('[data-testid="close"]')!.getAttribute('aria-label')).toBe(
      'Close',
    );
  });

  it('should give the focus and the typed text back to a field it interrupted', async () => {
    const { el, dialog, settle } = await mount(ORDINARY_DAY);
    const input = document.createElement('input');
    el.querySelector('main')!.appendChild(input);
    input.focus();
    input.value = 'a medias';

    await clockTo(BIRTHDAY, settle);
    expect(dialog()!.contains(document.activeElement)).toBeTrue();

    dialog()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settle();

    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('a medias');
  });

  it('should go away, with the bar, when the day ends while it is open', async () => {
    const { bar, dialog, settle } = await mount();

    await clockTo(ORDINARY_DAY, settle);

    expect(dialog()).toBeNull();
    expect(bar()).toBeNull();
    expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
  });

  it('should leave the cart alone on Back, and return if it was never closed', async () => {
    const { dialog, go } = await mount(BIRTHDAY, '/contacto');

    await go('/carrito');
    expect(dialog()).toBeNull();
    expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');

    await go('/contacto');
    expect(dialog()!.open).toBeTrue();
  });

  it('should open after leaving the cart from the menu, without keeping its scroll lock', async () => {
    const { fixture, dialog, go, settle } = await mount(BIRTHDAY, '/carrito');
    const navbar = fixture.debugElement.query(By.directive(NavbarComponent))
      .componentInstance as NavbarComponent;
    navbar.toggleMenu();
    await settle();

    await go('/contacto');
    expect(dialog()!.open).toBeTrue();
    expect(navbar.menuOpen()).toBeFalse();

    dialog()!.querySelector<HTMLElement>('[data-testid="close"]')!.click();
    await settle();
    expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
  });
});
