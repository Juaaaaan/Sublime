import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  provideTransloco,
  Translation,
  TranslocoLoader,
  TranslocoService,
  TranslocoTestingModule,
} from '@jsverse/transloco';
import { Observable, Subject } from 'rxjs';

import { ProductsService } from '../../../../core/services/products/products.service';
import { Product } from '../../../../shared/models/products/products.model';
import es from '../../../../../../public/i18n/es.json';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { JewelryCard } from './jewelry-card';

const PIECE: Product = {
  id: 'p1',
  name: 'Aro de prueba',
  slug: 'aro-de-prueba',
  description: 'Una descripción de prueba',
  price: 12,
  is_customizable: false,
  badge: 'Edición de prueba',
  category: { name: 'Nombre de la base', slug: 'pendientes' },
  collection: null,
  images: [{ url: '/test-piece.jpg', is_primary: true, sort_order: 1 }],
};

describe('JewelryCard', () => {
  let fixture: ComponentFixture<JewelryCard>;
  const el = () => fixture.nativeElement as HTMLElement;
  const link = () => el().querySelector('a')!;

  function render(piece: Product): void {
    fixture = TestBed.createComponent(JewelryCard);
    fixture.componentRef.setInput('piece', piece);
    fixture.detectChanges();
  }

  function messageOf(anchor: HTMLAnchorElement): string {
    const href = anchor.getAttribute('href')!;
    return decodeURIComponent(href.slice(href.indexOf('?text=') + '?text='.length));
  }

  beforeEach(() => {
    registerLocaleData(localeEs);
    TestBed.configureTestingModule({
      imports: [JewelryCard, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        {
          provide: ProductsService,
          useValue: { getPrimaryImage: (p: Product) => p.images[0]?.url ?? '' },
        },
      ],
    });
  });

  it('should show name, translated category and description', () => {
    render(PIECE);

    expect(el().querySelector('h3')!.textContent).toContain('Aro de prueba');
    expect(el().textContent).toContain('Pendientes');
    expect(el().textContent).not.toContain('Nombre de la base');
    expect(el().textContent).toContain('Una descripción de prueba');
  });

  it('should fall back to the stored category name when there is no translation', () => {
    render({ ...PIECE, category: { name: 'Categoría nueva', slug: 'sin-traduccion' } });

    expect(el().textContent).toContain('Categoría nueva');
    expect(el().textContent).not.toContain('jewelry.categories');
  });

  it('should leave out the category line when the piece has none', () => {
    render({ ...PIECE, category: null });

    expect(el().querySelector('p.uppercase')).toBeNull();
    expect(messageOf(link())).not.toContain('Categoría');
    expect(messageOf(link())).toContain('Precio: ');
  });

  it('should show the badge text when the piece has one', () => {
    render(PIECE);

    expect(el().querySelector('app-badge')!.textContent).toContain('Edición de prueba');
  });

  it('should not paint a badge nor reserve room for it when there is none', () => {
    render({ ...PIECE, badge: null });

    expect(el().querySelector('app-badge')).toBeNull();
  });

  it('should leave out the description when there is none', () => {
    render({ ...PIECE, description: '' });

    expect(el().querySelector('p.italic')).toBeNull();
  });

  it('should format the price in euros in Spanish', () => {
    render(PIECE);

    expect(el().textContent).toMatch(/12,00\s€/);
  });

  it('should format the price in the active language', () => {
    TestBed.inject(TranslocoService).setActiveLang('en');
    render({ ...PIECE, price: 1234.5 });

    expect(el().textContent).toContain('€1,234.50');
  });

  it('should show the photo in a 4:5 frame with its alt text', () => {
    render(PIECE);

    const img = el().querySelector('img')!;
    expect(img.getAttribute('alt')).toBe('Foto de la pieza «Aro de prueba»');
    expect(img.parentElement!.className).toContain('aspect-4/5');
  });

  it('should show the translated gap when the piece has no photo', () => {
    render({ ...PIECE, images: [] });

    expect(el().querySelector('img')).toBeNull();
    expect(el().textContent).toContain('Foto próxima');
  });

  it('should show the translated gap when the photo fails to load', () => {
    render(PIECE);

    el().querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(el().querySelector('img')).toBeNull();
    expect(el().textContent).toContain('Foto próxima');
    expect(link()).toBeTruthy();
  });

  it('should not claim immediate delivery, readiness to ship nor lead times', () => {
    render(PIECE);

    const text = el().textContent!.toLowerCase();
    expect(text).not.toContain('entrega inmediata');
    expect(text).not.toContain('listo para envío');
    expect(text).not.toContain('24 horas');
  });

  describe('image priority', () => {
    it('should not prioritise the photo by default', () => {
      render(PIECE);

      expect(el().querySelector('img')!.getAttribute('fetchpriority')).not.toBe('high');
    });

    it('should prioritise the photo when it is the first card', () => {
      fixture = TestBed.createComponent(JewelryCard);
      fixture.componentRef.setInput('piece', PIECE);
      fixture.componentRef.setInput('priority', true);
      fixture.detectChanges();

      expect(el().querySelector('img')!.getAttribute('fetchpriority')).toBe('high');
    });

    it('should not fail when the first piece has no photo', () => {
      fixture = TestBed.createComponent(JewelryCard);
      fixture.componentRef.setInput('piece', { ...PIECE, images: [] });
      fixture.componentRef.setInput('priority', true);
      fixture.detectChanges();

      expect(el().querySelector('img')).toBeNull();
    });
  });

  describe('order link', () => {
    it('should open WhatsApp in a new tab, safely and announced', () => {
      render(PIECE);

      expect(link().getAttribute('href')).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
      expect(link().getAttribute('target')).toBe('_blank');
      expect(link().getAttribute('rel')).toBe('noopener noreferrer');
      expect(link().textContent).toContain('Pedir por WhatsApp');
      expect(link().textContent).toContain('se abre en una pestaña nueva');
    });

    it('should ask for at least 44px of height and never wrap its label', () => {
      render(PIECE);

      expect(link().classList).toContain('min-h-11');
      expect(link().classList).toContain('whitespace-nowrap');
    });

    it('should keep the shared focus ring on the order link', () => {
      expect(link().classList).toContain('focus-visible:outline-2');
      expect(link().classList).toContain('focus-visible:outline-primary');
      expect(link().classList).not.toContain('outline-none');
    });

    it('should sit at the foot of a full-height card', () => {
      render(PIECE);

      expect(el().querySelector('article')!.classList).toContain('h-full');
      expect(link().parentElement!.classList).toContain('mt-auto');
      expect(link().classList).not.toContain('self-start');
    });

    it('should name the link without a space before the colon', () => {
      render(PIECE);

      expect(link().textContent!.replace(/\s+/g, ' ').trim()).toBe(
        'Pedir por WhatsApp: Aro de prueba (se abre en una pestaña nueva)',
      );
    });

    it('should follow a language change after rendering', () => {
      render(PIECE);
      TestBed.inject(TranslocoService).setActiveLang('en');
      fixture.detectChanges();

      expect(messageOf(link())).toContain('Category: Earrings');
      expect(el().textContent).toContain('Earrings');
    });

    it('should write name, category and price into the message', () => {
      render(PIECE);

      const text = messageOf(link());
      expect(text).toContain('Pieza: Aro de prueba');
      expect(text).toContain('Categoría: Pendientes');
      expect(text).toMatch(/Precio: 12,00\s€/);
    });

    it('should keep accents and symbols of the name intact in the message', () => {
      render({ ...PIECE, name: 'Aro & luna #2 ñandú' });

      expect(messageOf(link())).toContain('Pieza: Aro & luna #2 ñandú');
    });

    it('should write the message in English when the language is English', () => {
      TestBed.inject(TranslocoService).setActiveLang('en');
      render(PIECE);

      const text = messageOf(link());
      expect(text).toContain('Hi, I');
      expect(text).toContain('Piece: Aro de prueba');
      expect(text).toContain('Category: Earrings');
      expect(text).toContain('Price: €12.00');
    });

    it('should not add anything to the cart when following the WhatsApp link', () => {
      render(PIECE);
      const added = jasmine.createSpy('addToCart');
      fixture.componentInstance.addToCart.subscribe(added);
      link().addEventListener('click', (event) => event.preventDefault());

      link().click();

      expect(added).not.toHaveBeenCalled();
    });

    it('should ask once to add the piece, with a button named after it', () => {
      render(PIECE);
      const added = jasmine.createSpy('addToCart');
      fixture.componentInstance.addToCart.subscribe(added);
      const buttons = el().querySelectorAll<HTMLButtonElement>('app-button button');

      expect(buttons.length).toBe(1);
      expect(buttons[0].textContent!.replace(/\s+/g, ' ').trim()).toBe(
        'Añadir a la cesta: Aro de prueba',
      );
      buttons[0].click();
      expect(added).toHaveBeenCalledTimes(1);
    });
  });

  describe('when the language file arrives late', () => {
    it('should fill the category and the message once it loads, never with raw keys', () => {
      const file = new Subject<Translation>();
      class LateLoader implements TranslocoLoader {
        getTranslation(): Observable<Translation> {
          return file;
        }
      }
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [JewelryCard],
        providers: [
          provideZonelessChangeDetection(),
          provideTransloco({
            config: {
              availableLangs: ['es'],
              defaultLang: 'es',
              missingHandler: { logMissingKey: false },
            },
            loader: LateLoader,
          }),
          {
            provide: ProductsService,
            useValue: { getPrimaryImage: () => '' },
          },
        ],
      });
      render({ ...PIECE, images: [] });

      expect(messageOf(link())).not.toContain('jewelry.');
      expect(el().textContent).not.toContain('jewelry.categories');

      file.next(es as unknown as Translation);
      fixture.detectChanges();

      expect(el().textContent).toContain('Pendientes');
      expect(messageOf(link())).toContain('Categoría: Pendientes');
      expect(messageOf(link())).toContain('Hola, os escribo');
    });
  });
});
