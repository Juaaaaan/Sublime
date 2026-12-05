import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';

import { ProductsService } from '../../../../core/services/products/products.service';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { CollectionWithProducts, Product } from '../../../../shared/models/products/products.model';
import { CollectionChapter } from './collection-chapter';

function piece(id: string, url = `/test-${id}.jpg`): Product {
  return {
    id,
    name: `Pieza ${id}`,
    slug: `pieza-${id}`,
    description: '',
    price: 12,
    is_customizable: false,
    badge: null,
    category: null,
    collection: null,
    images: url ? [{ url, is_primary: true, sort_order: 0 }] : [],
  };
}

function collection(over: Partial<CollectionWithProducts> = {}): CollectionWithProducts {
  return {
    id: 'c1',
    name: 'Ethereal Petals',
    slug: 'ethereal-petals',
    description: 'Database description',
    products: [piece('a'), piece('b')],
    ...over,
  };
}

describe('CollectionChapter', () => {
  let fixture: ComponentFixture<CollectionChapter>;
  const el = () => fixture.nativeElement as HTMLElement;
  const toggle = () => el().querySelector<HTMLButtonElement>('button[aria-expanded]')!;
  const panel = () => el().querySelector(`#${toggle().getAttribute('aria-controls')}`)!;
  const cards = () => el().querySelectorAll('app-product-card');
  const label = () => toggle().querySelector('span > span:not(.invisible)')!.textContent!.trim();
  const press = (button: HTMLButtonElement) => {
    button.click();
    fixture.detectChanges();
  };

  async function mount(value = collection(), index = 0, platform = 'browser'): Promise<void> {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [CollectionChapter, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        { provide: PLATFORM_ID, useValue: platform },
        {
          provide: ProductsService,
          useValue: { getPrimaryImage: (p: Product) => p.images[0]?.url ?? '' },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CollectionChapter);
    fixture.componentRef.setInput('collection', value);
    fixture.componentRef.setInput('index', index);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(() => registerLocaleData(localeEs));
  afterEach(() => TestBed.resetTestingModule());

  it('should show the roman chapter number and the catalogue name as h2', async () => {
    await mount(collection(), 3);
    expect(el().textContent).toContain('Capítulo IV');
    expect(el().querySelector('h2')!.textContent!.trim()).toBe('Ethereal Petals');
  });

  it('should translate the description of a known slug and follow the language', async () => {
    await mount();
    expect(el().textContent).toContain('Inspirada en la belleza fugaz de la primavera');
    expect(el().textContent).not.toContain('Database description');

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el().textContent).toContain(
      'Inspired by the fleeting beauty of spring, each piece houses a single hand-selected blossom.',
    );
    expect(el().textContent).toContain('Chapter I');
    expect(el().querySelector('h2')!.textContent!.trim()).toBe('Ethereal Petals');
  });

  it('should fall back to the catalogue description for an unknown slug', async () => {
    await mount(collection({ slug: 'new-one' }));
    expect(el().textContent).toContain('Database description');
  });

  it('should render no empty paragraph without a description', async () => {
    await mount(collection({ slug: 'new-one', description: '' }));
    expect(Array.from(el().querySelectorAll('p')).every((p) => p.textContent!.trim())).toBeTrue();
  });

  it('should use the photo of the first piece that has one, with translated alt text', async () => {
    await mount(collection({ products: [piece('a', ''), piece('b'), piece('c')] }));
    const img = el().querySelector<HTMLImageElement>('app-card-media img')!;
    expect(img.getAttribute('src')).toContain('/test-b.jpg');
    expect(img.alt).toBe('Foto de la pieza «Pieza b», de la colección «Ethereal Petals»');
    expect(img.getAttribute('fetchpriority')).toBe('high');
  });

  it('should show the pending photo text when no piece has an image', async () => {
    await mount(collection({ products: [piece('a', '')] }), 1);
    expect(el().querySelector('app-card-media img')).toBeNull();
    expect(el().querySelector('app-card-media')!.textContent).toContain('Foto próxima');
  });

  it('should not emit an image on the server', async () => {
    await mount(collection(), 0, 'server');
    expect(el().querySelector('img')).toBeNull();
  });

  it('should keep the photo first in the DOM and mirror even chapters from md up', async () => {
    await mount(collection(), 0);
    const columns = () => Array.from(el().querySelector('section > div')!.children);
    expect(columns()[0].querySelector('app-card-media')).not.toBeNull();
    expect(columns()[0].classList).not.toContain('md:order-2');
    expect(toggle().className).toContain('bg-deep-moss');

    await mount(collection(), 1);
    expect(columns()[0].querySelector('app-card-media')).not.toBeNull();
    expect(columns()[0].classList).toContain('md:order-2');
    expect(columns()[1].classList).toContain('md:order-1');
    expect(toggle().className).toContain('border-deep-moss');
    expect(toggle().className).toContain('bg-transparent');
  });

  it('should start collapsed, pointing at a container that already exists', async () => {
    await mount();
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(panel()).not.toBeNull();
    expect(cards().length).toBe(0);
    expect(label()).toBe('Ver las piezas de Ethereal Petals');
  });

  it('should show and hide its pieces, announcing the state and keeping the focus', async () => {
    await mount();
    document.body.appendChild(el());
    const button = toggle();
    button.focus();

    press(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(label()).toBe('Ocultar las piezas de Ethereal Petals');
    expect(panel().querySelectorAll('app-product-card').length).toBe(2);
    expect(Array.from(panel().querySelectorAll('h3')).length).toBe(2);
    expect(toggle()).toBe(button);
    expect(document.activeElement).toBe(button);

    press(button);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(cards().length).toBe(0);
    expect(document.activeElement).toBe(button);
    el().remove();
  });

  it('should make the button 44px tall', async () => {
    await mount();
    document.body.appendChild(el());
    expect(toggle().className).toContain('py-cta-y');
    expect(toggle().className).toContain('text-cta');
    el().remove();
  });

  it('should cap the cover from md up and keep both labels in the same cell', async () => {
    await mount();
    expect(el().querySelector('app-card-media')!.parentElement!.classList).toContain(
      'md:max-w-120',
    );
    const labels = toggle().querySelectorAll('span > span');
    expect(labels.length).toBe(2);
    labels.forEach((span) => expect(span.classList).toContain('row-start-1'));
    expect(el().querySelectorAll('button[aria-expanded] .invisible').length).toBe(1);
  });

  describe('revealing the pieces on open', () => {
    let into: jasmine.Spy;
    let media: jasmine.Spy;

    /** Ventana de 800px: `panel` y `button` fijan donde cae cada caja. */
    async function openAt(panel: { top: number; bottom: number }, button = 400, reduced = false) {
      await mount();
      spyOnProperty(window, 'innerHeight').and.returnValue(800);
      media = spyOn(window, 'matchMedia').and.returnValue({ matches: reduced } as MediaQueryList);
      spyOn(Element.prototype, 'getBoundingClientRect').and.callFake(function (this: Element) {
        return (this.id ? panel : { top: button, bottom: button + 44 }) as DOMRect;
      });
      into = spyOn(Element.prototype, 'scrollIntoView');
      press(toggle());
      await fixture.whenStable();
    }

    const target = () => into.calls.mostRecent().object as Element;

    it('should scroll the panel just enough when it fits with the button', async () => {
      await openAt({ top: 600, bottom: 900 });
      expect(target()).toBe(panel());
      expect(into).toHaveBeenCalledOnceWith({ block: 'nearest', behavior: 'smooth' });
    });

    it('should bring the button under the header when both do not fit', async () => {
      await openAt({ top: 700, bottom: 1600 });
      expect(target()).toBe(toggle().closest('app-button')!);
      expect(into).toHaveBeenCalledOnceWith({ block: 'start', behavior: 'smooth' });
    });

    it('should not animate with reduced motion', async () => {
      await openAt({ top: 600, bottom: 900 }, 400, true);
      expect(media).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
      expect(into).toHaveBeenCalledOnceWith({ block: 'nearest', behavior: 'instant' });
    });

    it('should not scroll when the panel is already visible enough', async () => {
      await openAt({ top: 300, bottom: 1200 });
      expect(into).not.toHaveBeenCalled();
    });

    it('should not scroll when the panel is fully visible', async () => {
      await openAt({ top: 500, bottom: 780 });
      expect(into).not.toHaveBeenCalled();
    });

    it('should not scroll on close', async () => {
      await openAt({ top: 600, bottom: 900 });
      into.calls.reset();
      press(toggle());
      await fixture.whenStable();
      expect(into).not.toHaveBeenCalled();
    });
  });

  it('should report the piece asked to be added', async () => {
    await mount();
    const added: Product[] = [];
    fixture.componentInstance.addToCart.subscribe((p) => added.push(p));
    press(toggle());
    cards()[1].querySelector<HTMLButtonElement>('button')!.click();
    expect(added.map((p) => p.id)).toEqual(['b']);
  });
});
