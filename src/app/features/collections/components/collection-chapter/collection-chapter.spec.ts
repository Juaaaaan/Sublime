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
    expect(toggle().textContent!.trim()).toBe('Ver las piezas de Ethereal Petals');
  });

  it('should show and hide its pieces, announcing the state and keeping the focus', async () => {
    await mount();
    document.body.appendChild(el());
    const button = toggle();
    button.focus();

    press(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.textContent!.trim()).toBe('Ocultar las piezas de Ethereal Petals');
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

  it('should report the piece asked to be added', async () => {
    await mount();
    const added: Product[] = [];
    fixture.componentInstance.addToCart.subscribe((p) => added.push(p));
    press(toggle());
    cards()[1].querySelector<HTMLButtonElement>('button')!.click();
    expect(added.map((p) => p.id)).toEqual(['b']);
  });
});
