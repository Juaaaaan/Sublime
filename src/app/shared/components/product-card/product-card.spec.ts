import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { ProductCard } from './product-card';
import { Product } from '../../models/products/products.model';
import { TRANSLOCO_CONST_CONFIG } from '../../consts/translations/transloco.const';
import { ProductsService } from '../../../core/services/products/products.service';

const mockProduct: Product = {
  id: '1',
  name: 'Pieza de prueba',
  slug: 'pieza-de-prueba',
  description: 'Una descripción de prueba',
  price: 45.5,
  is_customizable: true,
  badge: null,
  category: { name: 'Categoría de prueba', slug: 'prueba' },
  collection: { name: 'Colección de prueba', slug: 'coleccion-de-prueba' },
  images: [{ url: '/test-piece.jpg', is_primary: true, sort_order: 0 }],
};

function createFixture(
  platform: string,
  product: Product = mockProduct,
): ComponentFixture<ProductCard> {
  registerLocaleData(localeEs);
  TestBed.configureTestingModule({
    imports: [ProductCard, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
    providers: [
      provideZonelessChangeDetection(),
      { provide: PLATFORM_ID, useValue: platform },
      {
        provide: ProductsService,
        useValue: { getPrimaryImage: (p: Product) => p.images[0]?.url ?? '' },
      },
    ],
  });
  const fixture = TestBed.createComponent(ProductCard);
  fixture.componentRef.setInput('product', product);
  fixture.detectChanges();
  return fixture;
}

describe('ProductCard', () => {
  afterEach(() => TestBed.resetTestingModule());

  describe('browser platform', () => {
    let fixture: ComponentFixture<ProductCard>;
    const el = () => fixture.nativeElement as HTMLElement;

    async function update(product: Product): Promise<void> {
      fixture.componentRef.setInput('product', product);
      fixture.detectChanges();
      await fixture.whenStable();
    }

    beforeEach(async () => {
      fixture = createFixture('browser');
      await fixture.whenStable();
    });

    it('should show the name in an h3', () => {
      expect(el().querySelector('h3')!.textContent!.trim()).toBe('Pieza de prueba');
    });

    it('should show the collection when there is one and nothing when there is not', async () => {
      expect(el().textContent).toContain('Colección de prueba');

      await update({ ...mockProduct, collection: null });
      expect(el().textContent).not.toContain('Colección de prueba');
    });

    it('should format the price in Spanish', () => {
      expect(el().textContent).toContain('45,50');
      expect(el().textContent).toContain('€');
    });

    it('should format the price in English', async () => {
      TestBed.inject(TranslocoService).setActiveLang('en');
      fixture.detectChanges();
      await fixture.whenStable();

      expect(el().textContent).toContain('€45.50');
    });

    it('should show the badge text over the photo only when the product has one', async () => {
      expect(el().querySelector('app-badge')).toBeNull();

      await update({ ...mockProduct, badge: 'Edición de prueba' });
      expect(el().querySelector('app-badge')!.textContent!.trim()).toBe('Edición de prueba');
    });

    it('should render the photo with a translated alternative text', () => {
      const img = el().querySelector('img')!;
      expect(img).toBeTruthy();
      expect(img.alt).toBe('Foto de la pieza «Pieza de prueba»');
    });

    it('should show the translated fallback when the product has no photo', async () => {
      await update({ ...mockProduct, images: [] });
      expect(el().querySelector('img')).toBeNull();
      expect(el().textContent).toContain('Foto próxima');
    });

    it('should show the translated fallback when the photo fails to load', async () => {
      el().querySelector('img')!.dispatchEvent(new Event('error'));
      await fixture.whenStable();
      expect(el().querySelector('img')).toBeNull();
      expect(el().textContent).toContain('Foto próxima');
    });

    it('should try again when the card receives another product', async () => {
      el().querySelector('img')!.dispatchEvent(new Event('error'));
      await fixture.whenStable();
      await update({
        ...mockProduct,
        images: [{ url: '/other.jpg', is_primary: true, sort_order: 0 }],
      });
      expect(el().querySelector('img')).toBeTruthy();
    });

    it('should push the price to the foot of the card with a minimum gap', () => {
      const price = el().querySelector('p.text-deep-moss')!;
      expect(price.classList).toContain('mt-auto');
      expect(price.classList).toContain('pt-sm');
    });

    it('should offer only the viewer: no other button, link, tabindex or pointer cursor', () => {
      expect(el().querySelectorAll('button, a, [tabindex]').length).toBe(1);
      expect(el().querySelector('[data-testid="piece-view"]')).toBeTruthy();
      expect(el().innerHTML).not.toContain('cursor-pointer');
    });

    it('should render exactly one add button, named after the piece, when asked', async () => {
      fixture.componentRef.setInput('addable', true);
      const added = jasmine.createSpy('addToCart');
      fixture.componentInstance.addToCart.subscribe(added);
      await fixture.whenStable();

      const buttons = el().querySelectorAll<HTMLButtonElement>('app-button button');
      expect(buttons.length).toBe(1);
      expect(el().querySelector('a')).toBeNull();
      expect(buttons[0].textContent!.replace(/\s+/g, ' ').trim()).toBe(
        'Añadir a la cesta: Pieza de prueba',
      );

      buttons[0].click();
      expect(added).toHaveBeenCalledTimes(1);
    });

    it('should not expose the retired API', () => {
      const card = fixture.componentInstance as unknown as Record<string, unknown>;
      for (const name of ['isNew', 'showAddBag', 'addToBag', 'stockStatus']) {
        expect(name in card).toBeFalse();
      }
    });
  });

  describe('server platform', () => {
    it('should not emit the photo on the server and show the fallback instead', async () => {
      const fixture = createFixture('server');
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;

      expect(el.querySelector('img')).toBeNull();
      expect(el.textContent).toContain('Foto próxima');
    });
  });
});
