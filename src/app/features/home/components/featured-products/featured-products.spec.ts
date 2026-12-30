import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { Component, LOCALE_ID, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Routes, provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { ProductsService } from '../../../../core/services/products/products.service';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { Product } from '../../../../shared/models/products/products.model';
import { FeaturedProducts } from './featured-products';

registerLocaleData(localeEs);

@Component({ template: '' })
class StubPage {}

const testRoutes: Routes = [
  { path: '', component: StubPage },
  { path: 'stock', component: StubPage },
];

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'p1',
    name: 'Colgante de margarita',
    slug: 'colgante-margarita',
    description: 'Una margarita seca dentro de resina transparente.',
    price: 48,
    is_customizable: false,
    badge: null,
    category: null,
    collection: { name: 'Pétalos', slug: 'petalos' },
    images: [{ url: 'images/home/rc-most_earrings.webp', is_primary: true, sort_order: 1 }],
    ...overrides,
  };
}

const THREE_PRODUCTS: Product[] = [
  makeProduct(),
  makeProduct({ id: 'p2', name: 'Anillo hexagonal', price: 42, collection: null }),
  makeProduct({ id: 'p3', name: 'Pendientes de helecho', price: 54 }),
];

/** Espera a que la hoja de estilos de la aplicacion este **aplicada** antes de medir. */
async function waitForProjectStyles(): Promise<void> {
  const probe = document.createElement('div');
  probe.className = 'max-w-content px-margin-safe py-16 text-body-lg';
  document.body.appendChild(probe);

  const applied = () => {
    const s = getComputedStyle(probe);
    return s.maxWidth === '1200px' && s.paddingLeft === '32px' && s.fontSize === '18px';
  };

  try {
    for (let i = 0; i < 200 && !applied(); i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    if (!applied()) throw new Error('la hoja de estilos del proyecto no llego a aplicarse');
  } finally {
    probe.remove();
  }
}

/**
 * Monta un marcado en un **iframe de 1280px**: Karma corre a 756px y las clases `lg:` no
 * llegan a aplicarse, asi que las tres columnas de la rejilla solo se pueden medir aqui.
 * Mismo patron que `hero.spec.ts` y `craft-relaxation.spec.ts`.
 */
async function renderAtDesktop(html: string): Promise<{ doc: Document; dispose: () => void }> {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'width:1280px;height:1400px;border:0;position:absolute;left:-9999px';
  document.body.appendChild(frame);

  const doc = frame.contentDocument!;
  doc.open();
  doc.write('<!doctype html><html><head></head><body></body></html>');
  doc.close();

  const css = Array.from(document.styleSheets)
    .flatMap((sheet) => {
      try {
        return Array.from(sheet.cssRules).map((rule) => rule.cssText);
      } catch {
        return [];
      }
    })
    .join('\n');
  const style = doc.createElement('style');
  style.textContent = css;
  doc.head.appendChild(style);

  doc.body.innerHTML = html;

  const probe = doc.querySelector('section') as HTMLElement;
  if (doc.defaultView!.getComputedStyle(probe).maxWidth !== '1200px') {
    throw new Error('el iframe de escritorio se monto sin la hoja de estilos del proyecto');
  }

  return { doc, dispose: () => frame.remove() };
}

describe('FeaturedProducts — «Latest Release»', () => {
  let fixture: ComponentFixture<FeaturedProducts>;
  let component: FeaturedProducts;

  const el = () => fixture.nativeElement as HTMLElement;
  const cards = () => Array.from(el().querySelectorAll('article')) as HTMLElement[];

  /**
   * Monta la seccion con el servicio de catalogo sustituido. `resolve` deja la consulta en
   * vuelo hasta que el caso la cierra, que es lo que permite observar el estado de carga.
   */
  async function mount(query: () => Promise<Product[]>): Promise<void> {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [FeaturedProducts, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter(testRoutes),
        { provide: LOCALE_ID, useValue: 'es-ES' },
        {
          provide: ProductsService,
          useValue: {
            getFeaturedProducts: query,
            getPrimaryImage: (product: Product) => product.images[0]?.url ?? '',
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FeaturedProducts);
    component = fixture.componentInstance;
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  }

  // El caso de `OnPush` no monta nada: sin la guarda, `afterEach` reventaria en el
  // componente que no existe y el fallo se le atribuiria a ese caso.
  afterEach(() => fixture?.nativeElement.remove());

  it('should create', async () => {
    await mount(() => Promise.resolve([]));
    expect(component).toBeTruthy();
  });

  /**
   * Era **el unico componente de la portada sin `OnPush`** (D-9). Se afirma sobre la
   * definicion compilada, no sobre el fichero fuente: es lo que Angular usa de verdad.
   */
  it('should declare OnPush change detection', () => {
    expect((FeaturedProducts as unknown as { ɵcmp: { onPush: boolean } }).ɵcmp.onPush).toBeTrue();
  });

  // ───────────── D-5: los tres estados, y que ninguno se parezca a otro ─────────────
  describe('the three states', () => {
    it('should announce the wait while the query is in flight', async () => {
      let release: (products: Product[]) => void = () => undefined;
      await mount(() => new Promise<Product[]>((resolve) => (release = resolve)));

      expect(component.state()).toBe('loading');
      const status = el().querySelector('[role="status"]') as HTMLElement;
      expect(status.textContent!.trim()).toBe('Cargando las últimas piezas…');
      // La region cuelga de la seccion, no del estado: sobrevive al cambio de estado.
      expect(status.parentElement!.tagName).toBe('SECTION');
      // Tres huecos con la forma de la tarjeta, fuera del arbol de accesibilidad.
      const skeleton = el().querySelector('[aria-hidden="true"]') as HTMLElement;
      expect(skeleton.querySelectorAll(':scope > div').length).toBe(3);
      expect(cards().length).toBe(0);

      release(THREE_PRODUCTS);
      // Dos esperas: la primera deja correr la microtarea que resuelve la consulta dentro
      // de `ngOnInit`; la segunda, la deteccion de cambios que repinta la seccion.
      await fixture.whenStable();
      await fixture.whenStable();
      // Persistente: el mismo nodo, ahora vacio. Un nodo nuevo con texto no se anuncia.
      expect(el().querySelector('[role="status"]')).toBe(status);
      expect(status.textContent!.trim()).toBe('');
      expect(el().querySelectorAll('[role="status"]').length).toBe(1);
      expect(cards().length).toBe(3);
    });

    it('should show the three pieces the catalogue returns', async () => {
      await mount(() => Promise.resolve(THREE_PRODUCTS));

      expect(component.state()).toBe('ready');
      expect(cards().length).toBe(3);
      expect(el().querySelector('[role="alert"]')).toBeNull();
      expect(el().textContent).not.toContain('Todavía no hay piezas');
    });

    it('should say the catalogue is empty when it really is', async () => {
      await mount(() => Promise.resolve([]));

      expect(component.isEmpty()).toBeTrue();
      expect(cards().length).toBe(0);
      expect(el().textContent).toContain('Todavía no hay piezas publicadas');
      // Lo que no puede decir: que algo ha fallado.
      expect(el().querySelector('[role="alert"]')).toBeNull();
    });

    /**
     * El caso que da sentido a la tarea: hasta ahora el servicio devolvia `[]` ante error y
     * un fallo de Supabase se leia como «no hay piezas». Son dos frases distintas, y el
     * fallo se anuncia con `role="alert"`.
     */
    it('should tell a failed load apart from an empty catalogue', async () => {
      await mount(() => Promise.reject(new Error('supabase caido')));

      expect(component.state()).toBe('error');
      const alert = el().querySelector('[role="alert"]') as HTMLElement;
      expect(alert.textContent).toContain('No se han podido cargar las piezas');
      expect(el().textContent).not.toContain('Todavía no hay piezas');
      // El mensaje de la excepcion no se ensena: no le dice nada a quien compra.
      expect(el().textContent).not.toContain('supabase caido');
      expect(cards().length).toBe(0);
    });
  });

  // ───────────────── La tarjeta: lo que sale del catalogo y lo que no ─────────────────
  describe('the card', () => {
    beforeEach(async () => {
      await mount(() => Promise.resolve(THREE_PRODUCTS));
    });

    it('should take the name, the price and the description from the catalogue', () => {
      const [first, second] = cards();

      expect(first.querySelector('h3')!.textContent!.trim()).toBe('Colgante de margarita');
      // 48,00 € sale del dato, no del marcado: el 48,00 € del frame era relleno.
      expect(first.querySelector('h3 + p')!.textContent!.replace(/\s/g, ' ').trim()).toBe(
        '48,00 €',
      );
      expect(second.querySelector('h3 + p')!.textContent!.replace(/\s/g, ' ').trim()).toBe(
        '42,00 €',
      );
      expect(first.textContent).toContain('Una margarita seca dentro de resina transparente.');
    });

    it('should badge the piece with its collection, and only when it has one', () => {
      expect(cards()[0].querySelector('app-chip')!.textContent!.trim()).toBe('Pétalos');
      // El segundo producto no pertenece a ninguna coleccion: no se inventa distintivo.
      expect(cards()[1].querySelector('app-chip')).toBeNull();
    });

    it('should show a square photograph through NgOptimizedImage', () => {
      const frameBox = cards()[0].querySelector('app-card-media') as HTMLElement;
      const box = frameBox.getBoundingClientRect();

      expect(box.width / box.height).toBeCloseTo(1, 2);
      expect(getComputedStyle(frameBox).borderRadius).toBe('8px');

      const image = frameBox.querySelector('img') as HTMLImageElement;
      // `NgOptimizedImage` es quien copia `ngSrc` a `src`.
      expect(image.getAttribute('src')).toContain('rc-most_earrings.webp');
      expect(image.getAttribute('alt')).toBe('Colgante de margarita');
    });

    /**
     * D-4: las URL firmadas del catalogo estan rotas hoy, y un 403 dejaba un hueco sin
     * explicacion. El respaldo se dispara con el evento real de la imagen.
     */
    it('should fall back to «sin imagen» when the photograph fails to load', async () => {
      const image = cards()[0].querySelector('img') as HTMLImageElement;
      image.dispatchEvent(new Event('error'));
      await fixture.whenStable();

      expect(cards()[0].querySelector('img')).toBeNull();
      expect(cards()[0].textContent).toContain('Sin imagen');
      // Solo cae la que falla: las otras dos siguen con su foto.
      expect(el().querySelectorAll('img').length).toBe(2);
    });

    it('should set the name at 24px and the price at 18px bold, aligned by the baseline', () => {
      const title = cards()[0].querySelector('h3') as HTMLElement;
      const price = cards()[0].querySelector('h3 + p') as HTMLElement;
      const description = cards()[0].querySelector('article > div:last-child > p') as HTMLElement;

      expect(getComputedStyle(title).fontSize).toBe('24px');
      expect(getComputedStyle(price).fontSize).toBe('18px');
      expect(getComputedStyle(price).fontWeight).toBe('700');
      expect(getComputedStyle(price.parentElement!).alignItems).toBe('baseline');
      expect(getComputedStyle(description).fontStyle).toBe('italic');
      expect(getComputedStyle(description).fontSize).toBe('16px');
    });

    it('should paint no invented finish swatches', () => {
      // Los tres circulos del frame son `bg-[#E5D3B3]`, `bg-[#D1D5DB]` y `bg-[#C2825E]`:
      // hex en linea de acabados que el catalogo no guarda.
      expect(el().innerHTML).not.toMatch(/[a-z]-\[/);
      for (const banned of ['shadow-lg', 'shadow-xl', 'shadow-md', 'shadow-sm', 'drop-shadow']) {
        expect(el().innerHTML).not.toContain(banned);
      }
    });
  });

  // ─────────────────────────── Medidas de la tabla «4.» ───────────────────────────
  describe('layout against the WEB frame', () => {
    beforeEach(async () => {
      await mount(() => Promise.resolve(THREE_PRODUCTS));
    });

    it('should wrap the section at 1200px with the safe margin and 64px of air', async () => {
      const styles = getComputedStyle(el().querySelector('section') as HTMLElement);

      expect(styles.maxWidth).toBe('1200px');
      // 16px por debajo de `md` (Karma mide 756px) y el margen seguro de 32px desde ahi.
      expect(styles.paddingLeft).toBe('16px');
      expect(styles.paddingTop).toBe('64px');
      expect(styles.paddingBottom).toBe('64px');

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const wide = doc.defaultView!.getComputedStyle(doc.querySelector('section')!);
        expect(wide.paddingLeft).toBe('32px');
        expect(wide.paddingRight).toBe('32px');
      } finally {
        dispose();
      }
    });

    it('should head the section with a 28px title, 32px from md, and a link to the catalogue', async () => {
      const heading = el().querySelector('h2') as HTMLElement;
      expect(getComputedStyle(heading).fontSize).toBe('28px');

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const wide = doc.defaultView!.getComputedStyle(doc.querySelector('h2')!);
        expect(wide.fontSize).toBe('32px');
      } finally {
        dispose();
      }

      const link = el().querySelector('header a') as HTMLAnchorElement;
      expect(link.tagName).toBe('A');
      expect(link.getAttribute('href')).toBe('/stock');
      expect(getComputedStyle(link).fontSize).toBe('14px');
      expect(link.className.split(/\s+/)).toContain('max-xl:min-h-11');
    });

    it('should lay the pieces out in three columns with a 32px gap on desktop', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);

      try {
        const view = doc.defaultView!;
        const grid = doc.querySelector('section > div') as HTMLElement;

        expect(view.getComputedStyle(grid).gridTemplateColumns.split(' ').length).toBe(3);
        expect(view.getComputedStyle(grid).columnGap).toBe('32px');

        const boxes = Array.from(grid.querySelectorAll(':scope > article')).map((card) =>
          card.getBoundingClientRect(),
        );
        expect(boxes.length).toBe(3);
        expect(boxes[1].top).toBeCloseTo(boxes[0].top, 0);
        expect(boxes[0].width).toBeCloseTo(boxes[2].width, 0);
      } finally {
        dispose();
      }
    });
  });

  // ─────────────────────────── Texto, todo por Transloco ───────────────────────────
  describe('translations', () => {
    it('should translate the section copy, and leave the catalogue data alone', async () => {
      await mount(() => Promise.resolve(THREE_PRODUCTS));
      const transloco = TestBed.inject(TranslocoService);

      expect(el().querySelector('h2')!.textContent!.trim()).toBe('Últimas piezas');
      expect(el().querySelector('header a')!.textContent!.trim()).toBe('Ver todas las piezas');

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(el().querySelector('h2')!.textContent!.trim()).toBe('Latest pieces');
      expect(el().querySelector('header a')!.textContent!.trim()).toBe('See every piece');
      // El nombre de la pieza es dato del catalogo, no cadena de interfaz: no se traduce.
      expect(cards()[0].querySelector('h3')!.textContent!.trim()).toBe('Colgante de margarita');

      transloco.setActiveLang('es');
      await fixture.whenStable();
    });

    it('should translate the empty and error messages too', async () => {
      await mount(() => Promise.reject(new Error('caido')));
      const transloco = TestBed.inject(TranslocoService);

      transloco.setActiveLang('en');
      await fixture.whenStable();
      expect(el().querySelector('[role="alert"]')!.textContent).toContain(
        'could not be loaded right now',
      );

      transloco.setActiveLang('es');
      await fixture.whenStable();
    });
  });
});
