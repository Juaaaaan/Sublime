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
});
