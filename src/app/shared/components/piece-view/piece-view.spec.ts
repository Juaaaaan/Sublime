import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { ProductsService } from '../../../core/services/products/products.service';
import { Product } from '../../models/products/products.model';
import { PieceView } from './piece-view';

const product = (count: number): Product => ({
  id: 'p1',
  name: 'Colgante',
  slug: 'colgante',
  description: '',
  price: 10,
  is_customizable: false,
  badge: null,
  category: null,
  collection: null,
  images: Array.from({ length: count }, (_, i) => ({
    url: `/pieza-${i}.png`,
    is_primary: i === 0,
    sort_order: i,
  })),
});

describe('PieceView and ProductViewer', () => {
  let fixture: ComponentFixture<PieceView>;
  let host: HTMLElement;

  async function create(count: number): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [
        PieceView,
        TranslocoTestingModule.forRoot({
          langs: {
            es: {
              common: { close: 'Cerrar' },
              viewer: {
                open: 'Ver {{name}}',
                zoom: 'Ampliar',
                hint: '-',
                image_alt: '{{name}} {{index}}/{{total}}',
                previous: 'Anterior',
                next: 'Siguiente',
                thumbnail: 'Foto {{index}}',
                position: '{{index}} de {{total}}',
              },
            },
          },
          translocoConfig: { availableLangs: ['es'], defaultLang: 'es' },
          preloadLangs: true,
        }),
      ],
      // Las rutas de las fotos no existen: no importa que no carguen.
      providers: [
        { provide: ProductsService, useValue: { publicImageUrl: (url: string) => url } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PieceView);
    fixture.componentRef.setInput('product', product(count));
    host = fixture.nativeElement as HTMLElement;
    document.body.appendChild(host);
    await settle();
  }

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  }

  // Otro spec puede dejar el desplazamiento bloqueado y el visor restaura lo que encuentra.
  beforeEach(() => (document.body.style.overflow = ''));
  afterEach(() => host.remove());

  const dialog = () => host.querySelector('dialog');
  const byLabel = (label: string) => host.querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
  const stage = () => host.querySelector<HTMLElement>('[data-testid="viewer-stage"]')!;
  const photo = () => stage().querySelector('img')!;

  /** `close` llega en otra tarea, asi que se espera al evento y no a un plazo. */
  async function closeWith(action: () => void): Promise<void> {
    const closed = new Promise((resolve) =>
      dialog()!.addEventListener('close', resolve, { once: true }),
    );
    action();
    await closed;
    await settle();
  }

  async function open(): Promise<void> {
    byLabel('Ver Colgante').click();
    await settle();
  }

  async function press(key: string): Promise<void> {
    dialog()!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await settle();
  }

  function move(pointerType: string, x: number, y: number): void {
    const box = stage().getBoundingClientRect();
    stage().dispatchEvent(
      new PointerEvent('pointermove', {
        pointerType,
        clientX: box.left + box.width * x,
        clientY: box.top + box.height * y,
      }),
    );
  }

  it('renders no trigger for a piece without photos', async () => {
    await create(0);

    expect(host.querySelector('button')).toBeNull();
  });

  it('opens a modal dialog, locks the page scroll and releases both on close', async () => {
    await create(1);
    expect(dialog()).toBeNull();

    await open();
    expect(dialog()!.open).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(byLabel('Siguiente')).toBeNull();

    await closeWith(() => byLabel('Cerrar').click());

    expect(dialog()).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('closes on a backdrop click but not on a click inside', async () => {
    await create(1);
    await open();

    dialog()!.querySelector('h2')!.click();
    expect(dialog()!.open).toBe(true);

    await closeWith(() => dialog()!.click());

    expect(dialog()).toBeNull();
  });

  it('walks the gallery with buttons, thumbnails and arrows, wrapping around', async () => {
    await create(3);
    await open();
    expect(photo().alt).toBe('Colgante 1/3');

    byLabel('Anterior').click();
    await settle();
    expect(photo().alt).toBe('Colgante 3/3');

    byLabel('Siguiente').click();
    await settle();
    expect(photo().alt).toBe('Colgante 1/3');

    byLabel('Foto 2').click();
    await settle();
    expect(photo().alt).toBe('Colgante 2/3');
    expect(byLabel('Foto 2').getAttribute('aria-current')).toBe('true');

    await press('ArrowRight');
    expect(photo().alt).toBe('Colgante 3/3');
    await press('ArrowLeft');
    expect(photo().alt).toBe('Colgante 2/3');
  });

  it('zooms from the keyboard and pans with the arrows without changing photo', async () => {
    await create(2);
    await open();

    stage().click();
    await settle();
    expect(stage().getAttribute('aria-pressed')).toBe('true');
    expect(photo().style.transform).toBe('scale(2.5)');

    await press('ArrowRight');
    await press('ArrowDown');
    expect(photo().style.transformOrigin).toContain('60% 60%');
    expect(photo().alt).toBe('Colgante 1/2');

    stage().click();
    await settle();
    expect(stage().getAttribute('aria-pressed')).toBe('false');
  });

  it('zooms where the mouse clicks and follows the pointer', async () => {
    await create(1);
    await open();
    const box = stage().getBoundingClientRect();

    stage().dispatchEvent(
      new MouseEvent('click', { detail: 1, clientX: box.left, clientY: box.top }),
    );
    await settle();
    expect(photo().style.transformOrigin).toContain('0% 0%');

    move('touch', 1, 1);
    await settle();
    expect(photo().style.transformOrigin).toContain('100% 100%');
  });

  it('tilts with a mouse, not with touch, and straightens when it leaves', async () => {
    await create(1);
    await open();
    spyOn(window, 'matchMedia').and.returnValue({ matches: false } as MediaQueryList);

    move('touch', 1, 0.5);
    await settle();
    expect(photo().style.transform).toContain('rotateY(0deg)');

    move('mouse', 1, 0.5);
    await settle();
    expect(photo().style.transform).toContain('rotateY(8deg)');

    stage().dispatchEvent(new PointerEvent('pointerleave'));
    await settle();
    expect(photo().style.transform).toContain('rotateY(0deg)');
  });

  it('does not tilt with reduced motion', async () => {
    await create(1);
    await open();
    spyOn(window, 'matchMedia').and.returnValue({ matches: true } as MediaQueryList);

    move('mouse', 1, 0.5);
    await settle();

    expect(photo().style.transform).toContain('rotateY(0deg)');
  });
});
