import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';
import { LayoutComponent } from './layout';
import { NavbarComponent } from '../navbar/navbar';
import { CartDrawerComponent } from '../../cart-drawer/cart-drawer';
import { TranslocoTestingModule, TranslocoTestingOptions } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../../consts/translations/transloco.const';

const translocoOptions: TranslocoTestingOptions = TRANSLOCO_CONST_CONFIG;

describe('LayoutComponent', () => {
  let component: LayoutComponent;
  let fixture: ComponentFixture<LayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayoutComponent, TranslocoTestingModule.forRoot(translocoOptions)],
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideNoopAnimations()],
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

  it('toggleCart opens and closes the cart and updates child isOpen', async () => {
    // open
    component.toggleCart();
    await settle();
    expect(component.cartOpen()).toBeTrue();

    const drawerCmp = drawer().componentInstance as CartDrawerComponent;
    expect(drawerCmp.isOpen()).toBeTrue();

    // close
    component.toggleCart();
    await settle();
    expect(component.cartOpen()).toBeFalse();
    expect(drawerCmp.isOpen()).toBeFalse();
  });

  it('should close the layout state when the drawer closes itself', async () => {
    component.toggleCart();
    await settle();

    (drawer().componentInstance as CartDrawerComponent).isOpen.set(false);
    await settle();

    expect(component.cartOpen()).toBeFalse();
  });

  /**
   * La cadena completa con un click real, sin espias ni llamadas al metodo: el boton del
   * carrito de la cabecera —localizado por su icono, no por su etiqueta, que es traducida—
   * abre el cajon. Los otros casos emiten el `output` o llaman a `toggleCart()` a mano, asi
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

  it('navbar cartClick output triggers toggleCart', () => {
    const spy = spyOn(component, 'toggleCart');
    const navDebug = fixture.debugElement.query(By.directive(NavbarComponent));
    const navCmp = navDebug.componentInstance;
    // simulate navbar emitting the cartClick output
    navCmp.cartClick.emit();
    expect(spy).toHaveBeenCalled();
  });
});
