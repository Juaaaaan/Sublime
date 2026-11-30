import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Route, Routes, provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { routes as appRoutes } from '../../app.routes';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import { Home } from './home';

/**
 * Todas las URL absolutas que `app.routes.ts` declara, **sin el comodin**: `**` redirige a
 * la portada, asi que si se contara como ruta declarada cualquier enlace roto pasaria el
 * test mientras la visitante acaba en otra pagina sin enterarse.
 *
 * Se deriva del fichero de rutas y no de una lista escrita a mano: una ruta nueva entra
 * sola, y borrar una ruta hace fallar a quien la enlazaba.
 */
function declaredUrls(children: Routes, parent = ''): string[] {
  return children.flatMap((route: Route) => {
    if (route.path === '**') {
      return [];
    }

    const url = `${parent}/${route.path ?? ''}`.replace(/\/+$/, '') || '/';
    return [url, ...declaredUrls(route.children ?? [], url === '/' ? '' : url)];
  });
}

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter(appRoutes),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Requirement: The home page says what the shop sells
  // Scenario: Only lines with a page are linked
  /**
   * La regla del navbar, aplicada a la portada entera: **ningun enlace puede apuntar a una
   * ruta que `app.routes.ts` no declare**. No es una lista de rutas prohibidas escrita a
   * mano —`/joyeria`, `/tote-bags`, `/talleres`— porque esa lista envejece en cuanto alguien
   * inventa una cuarta pagina; se compara contra lo que el enrutador declara de verdad.
   *
   * El comodin `**` queda fuera a proposito: redirige a la portada, de modo que un enlace
   * roto *parece* funcionar y deja a la visitante en otro sitio sin decirselo.
   */
  it('should not link to any route that app.routes.ts does not declare', () => {
    const urls = declaredUrls(appRoutes);
    const links = Array.from(el().querySelectorAll<HTMLAnchorElement>('a[href]'));

    expect(links.length).toBeGreaterThan(0);

    for (const link of links) {
      const href = link.getAttribute('href')!;

      // Un enlace externo o un ancla interna no se resuelve contra el enrutador
      if (/^(https?:|mailto:|tel:|#)/.test(href)) continue;

      const path = href.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
      expect(urls).withContext(href).toContain(path);
    }
  });

  // Requirement: Every interactive element works with a keyboard
  // Scenario: Focusable elements are announced
  /**
   * El otro lado de la misma moneda: lo que navega tiene que ser un `<a>`. Un
   * `<div [routerLink]>` es enfocable, no tiene rol de enlace y **no se activa con Intro**
   * (WCAG 2.1.1), y es lo que `category-tabs` hace hoy —se retira en el grupo 6—. Este caso
   * documenta el estado real mientras tanto.
   */
  it('should keep every routerLink on a real anchor once category-tabs is gone', () => {
    const fakeLinks = Array.from(el().querySelectorAll('[routerlink]')).filter(
      (node) => node.tagName !== 'A',
    );

    // Los dos `<div [routerLink]>` de `category-tabs` (D-1, tarea 6.1). Fuera de esa
    // seccion no queda ninguno, y «Nuestras Creaciones» no anade ninguno nuevo.
    expect(fakeLinks.every((node) => node.closest('app-category-tabs') !== null)).toBeTrue();
  });

  /**
   * Decision D-9: la portada ya no tiene rejilla de destacados, asi que **no consulta
   * Supabase**. El test lo afirma de dos maneras: no queda ni una tarjeta de producto en
   * la pagina, y el propio `TestBed` no provee `ProductsService` —si alguien vuelve a
   * colgar una seccion con datos de la portada, montara el cliente real de Supabase desde
   * el navegador de Karma y este fichero dejara de pasar en silencio.
   */
  it('should not keep a featured products grid on the page (decision D-9)', () => {
    expect(el().querySelector('app-featured-products')).toBeNull();
    expect(el().querySelectorAll('app-product-card').length).toBe(0);
  });

  // Requirement: The home page says what the shop sells
  // Scenario: Product lines are on the page
  it('should put the three product lines on the page', () => {
    const creations = el().querySelector('app-creations') as HTMLElement;

    expect(creations).toBeTruthy();
    expect(creations.querySelectorAll('app-content-card').length).toBe(2);
    expect(creations.textContent).toContain('Joyería de resina');
    expect(creations.textContent).toContain('Tote bags ilustradas');
    expect(creations.textContent).toContain('Talleres de resina');
  });
});
