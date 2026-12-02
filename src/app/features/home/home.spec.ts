import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Route, Routes, provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { routes as appRoutes } from '../../app.routes';
import { ProductsService } from '../../core/services/products/products.service';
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
        // La portada no debe hablar con Supabase durante el test: el cliente real abriria
        // una conexion de verdad desde el navegador de Karma.
        {
          provide: ProductsService,
          useValue: {
            getFeaturedProducts: () => Promise.resolve([]),
            getPrimaryImage: () => '',
          },
        },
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
   * (WCAG 2.1.1).
   *
   * Este caso admitia una excepcion —los dos `<div [routerLink]>` de `category-tabs`,
   * mientras se daba por hecho que esa seccion se borraba (D-1)—. La seccion se queda y sus
   * tarjetas son anclas desde la tarea 4.1, asi que la excepcion desaparece: **en toda la
   * portada no puede quedar ni uno**.
   */
  it('should keep every routerLink on a real anchor', () => {
    const fakeLinks = Array.from(el().querySelectorAll('[routerlink]')).filter(
      (node) => node.tagName !== 'A',
    );

    expect(fakeLinks.map((node) => node.tagName)).toEqual([]);
    // Ni un elemento enfocable a mano que haga de enlace sin serlo.
    expect(el().querySelectorAll('[tabindex]:not(a):not(button)').length).toBe(0);
  });

  /**
   * El orden de las siete secciones del frame WEB: hero, cita, Elements, Latest Release,
   * «En el taller», «El oficio como calma» y la banda de garantias.
   */
  it('should lay the sections out in the order of the WEB frame', () => {
    const order = Array.from(el().querySelector('#rc-home')!.children).map((n) =>
      n.tagName.toLowerCase(),
    );

    expect(order).toEqual([
      'app-hero',
      'app-quote-band',
      'app-category-tabs',
      'app-featured-products',
      'app-workshop',
      'app-craft-relaxation',
      'app-guarantees-band',
    ]);
  });

  // Requirement: The home page says what the shop sells
  // Scenario: Product lines are on the page
  /**
   * `Creations` —el bento que presentaba joyeria, tote bags y talleres— **se retira en la
   * tarea 4.3**: se construyo contra «Nueva Propuesta» y la portada WEB no tiene esa
   * seccion. Lo que la portada dice que vende pasa a decirlo «The Botanical Elements», con
   * las categorias de joyeria y dos tarjetas que llevan al catalogo, y «Latest Release»,
   * con las piezas de verdad.
   *
   * Las tote bags **si estan**: son la tarjeta 2 de «The Botanical Elements», sin foto ni
   * enlace hasta D8 y el change 13. Los talleres los presentan el CTA del hero y «En el
   * taller» (grupo 5); la pagina propia llega con el change 12. Este caso afirma lo que la
   * portada presenta hoy, no lo que presentara cuando esas paginas existan.
   */
  it('should present the catalogue it has, through the two sections that carry it', () => {
    const elements = el().querySelector('app-category-tabs') as HTMLElement;
    const latest = el().querySelector('app-featured-products') as HTMLElement;

    expect(el().querySelector('app-creations')).toBeNull();
    expect(elements).toBeTruthy();
    expect(latest).toBeTruthy();

    // Las cinco categorias de joyeria, cada una identificable.
    expect(Array.from(elements.querySelectorAll('ul > li')).map((li) => li.textContent!.trim())).toEqual([
      'Pendientes',
      'Colgantes',
      'Pulseras',
      'Anillos',
      'Tote bags',
    ]);
    // Dos tarjetas, las dos con pagina: pendientes lleva a /joyeria y tote bags a /tote-bags.
    expect(elements.querySelectorAll('section > div > *').length).toBe(2);
    expect(Array.from(elements.querySelectorAll('a')).map((a) => a.getAttribute('href'))).toEqual([
      '/joyeria',
      '/tote-bags',
    ]);
    expect(elements.textContent).toContain('Tote bags ilustradas');
    expect(latest.querySelector('a')!.getAttribute('href')).toBe('/stock');
  });
});
