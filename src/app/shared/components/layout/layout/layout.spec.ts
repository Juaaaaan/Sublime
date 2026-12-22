import { provideZonelessChangeDetection } from '@angular/core';
import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { By } from '@angular/platform-browser';
import { LayoutComponent } from './layout';
import { NavbarComponent } from '../navbar/navbar';
import { CartDrawerComponent } from '../../cart-drawer/cart-drawer';
import { TranslocoTestingModule, TranslocoTestingOptions } from '@jsverse/transloco';
import { CLOCK } from '../../../consts/promotions/promotions.const';
import { TRANSLOCO_CONST_CONFIG } from '../../../consts/translations/transloco.const';

const translocoOptions: TranslocoTestingOptions = TRANSLOCO_CONST_CONFIG;

/** Un dia sin promociones, para que el reloj real no abra el pop-up del cumpleanos. */
const ordinaryDay = { provide: CLOCK, useValue: () => new Date('2027-03-10T11:00:00Z') };

describe('LayoutComponent', () => {
  let component: LayoutComponent;
  let fixture: ComponentFixture<LayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayoutComponent, TranslocoTestingModule.forRoot(translocoOptions)],
      providers: [provideZonelessChangeDetection(), provideRouter([]), ordinaryDay],
    }).compileComponents();

    fixture = TestBed.createComponent(LayoutComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the navbar', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-navbar')).toBeTruthy();
  });

  it('should render the footer', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-footer')).toBeTruthy();
  });

  it('should render the router outlet', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('router-outlet')).toBeTruthy();
  });

  const drawer = () => fixture.debugElement.query(By.directive(CartDrawerComponent));

  /** El panel va en un bloque `@defer`: su carga necesita alguna vuelta mas que `whenStable`. */
  async function settle(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      await fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve));
    }
  }

  it('should have cart closed initially and not create the deferred drawer', () => {
    expect(component.cartOpen()).toBeFalse();
    expect(drawer()).toBeNull();
  });

  it('openCart opens the cart, stays open on a second click and follows the drawer', async () => {
    component.openCart();
    component.openCart();
    await settle();
    expect(component.cartOpen()).toBeTrue();

    const drawerCmp = drawer().componentInstance as CartDrawerComponent;
    expect(drawerCmp.isOpen()).toBeTrue();

    component.cartOpen.set(false);
    await settle();
    expect(component.cartOpen()).toBeFalse();
    expect(drawerCmp.isOpen()).toBeFalse();
  });

  it('should close the layout state when the drawer closes itself', async () => {
    component.openCart();
    await settle();

    (drawer().componentInstance as CartDrawerComponent).isOpen.set(false);
    await settle();

    expect(component.cartOpen()).toBeFalse();
  });

  /**
   * La cadena completa con un click real, sin espias ni llamadas al metodo: el boton del
   * carrito de la cabecera —localizado por su icono, no por su etiqueta, que es traducida—
   * abre el cajon. Los otros casos emiten el `output` o llaman a `openCart()` a mano, asi
   * que ninguno comprueba que el boton del marcado sigue conectado a la salida.
   */
  it('clicking the cart button in the real navbar opens the drawer', async () => {
    const el: HTMLElement = fixture.nativeElement;
    const cartButton = Array.from(el.querySelectorAll<HTMLButtonElement>('app-navbar button')).find(
      (b) => b.querySelector('svg path[d^="M16 11"]'),
    );

    expect(cartButton).withContext('el boton del carrito de la cabecera').toBeTruthy();
    expect(component.cartOpen()).toBeFalse();

    cartButton!.click();
    await settle();

    expect(component.cartOpen()).toBeTrue();

    const drawerCmp = fixture.debugElement.query(By.directive(CartDrawerComponent))
      .componentInstance as CartDrawerComponent;
    expect(drawerCmp.isOpen()).toBeTrue();
  });

  it('navbar cartClick output triggers openCart', () => {
    const spy = spyOn(component, 'openCart');
    const navDebug = fixture.debugElement.query(By.directive(NavbarComponent));
    const navCmp = navDebug.componentInstance;
    // simulate navbar emitting the cartClick output
    navCmp.cartClick.emit();
    expect(spy).toHaveBeenCalled();
  });

  describe('while the drawer downloads', () => {
    async function mountDeferred(state: DeferBlockState) {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [LayoutComponent, TranslocoTestingModule.forRoot(translocoOptions)],
        providers: [provideZonelessChangeDetection(), provideRouter([]), ordinaryDay],
        deferBlockBehavior: DeferBlockBehavior.Manual,
      });
      const other = TestBed.createComponent(LayoutComponent);
      await other.whenStable();
      other.componentInstance.openCart();
      // En plantilla: la barra del cumpleanos, el panel de la cesta y el pop-up.
      const [, block] = await other.getDeferBlocks();
      await block.render(state);
      await other.whenStable();
      return { other, el: other.nativeElement as HTMLElement };
    }

    it('should say it is loading', async () => {
      const { el } = await mountDeferred(DeferBlockState.Loading);

      const said = Array.from(el.querySelectorAll('[role="status"]'), (n) => n.textContent!.trim());
      expect(said).toContain('Abriendo tu cesta…');
    });

    it('should offer the cart page when the download fails', async () => {
      const { other, el } = await mountDeferred(DeferBlockState.Error);
      const alert = el.querySelector('[role="alert"]')!;
      expect(alert.textContent).toContain('No hemos podido abrir el panel.');
      const link = alert.querySelector('a')!;
      expect(link.getAttribute('href')).toBe('/carrito');

      spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
      link.click();
      await other.whenStable();

      expect(other.componentInstance.cartOpen()).toBeFalse();
      expect(el.querySelector('[role="alert"]')).toBeNull();
    });
  });
});
