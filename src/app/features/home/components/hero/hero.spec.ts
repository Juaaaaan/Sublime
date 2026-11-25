import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { Hero } from './hero';

describe('Hero', () => {
  let component: Hero;
  let fixture: ComponentFixture<Hero>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Hero, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
    }).compileComponents();

    fixture = TestBed.createComponent(Hero);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the hero texts in the active language', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')!.textContent).toContain('Belleza');
    expect(el.querySelector('h1 em')!.textContent).toBe('etérea');
    expect(el.querySelector('img')!.getAttribute('alt')).toBe(
      'Joyería artesanal de resina de Sublime',
    );
    expect(el.textContent).toContain('Ver colecciones');
  });

  /**
   * Prueba el cambio de idioma en las **dos direcciones**. Al pasar `defaultLang` a `es`
   * este caso quedo pidiendo `setActiveLang('es')`, que es el idioma que ya estaba activo:
   * el test seguia verde sin que nada cambiase de idioma, y habria pasado igual con el
   * fichero `en` roto. La sonda tiene que ser el idioma que **no** es el de arranque.
   */
  it('should translate the hero texts when the language changes', async () => {
    const transloco = TestBed.inject(TranslocoService);
    const el: HTMLElement = fixture.nativeElement;

    expect(transloco.getActiveLang()).toBe('es');

    transloco.setActiveLang('en');
    await fixture.whenStable();

    expect(el.querySelector('h1')!.textContent).toContain('Wearable');
    expect(el.querySelector('h1')!.textContent).not.toContain('Belleza');
    expect(el.querySelector('h1 em')!.textContent).toBe('ethereal');
    expect(el.querySelector('img')!.getAttribute('alt')).toBe(
      'Handcrafted resin jewelry by Sublime',
    );
    expect(el.textContent).toContain('View collections');
    expect(el.textContent).toContain('Our story');

    transloco.setActiveLang('es');
    await fixture.whenStable();

    expect(el.querySelector('h1')!.textContent).toContain('Belleza');
    expect(el.querySelector('img')!.getAttribute('alt')).toBe(
      'Joyería artesanal de resina de Sublime',
    );
    expect(el.textContent).toContain('Ver colecciones');
    expect(el.textContent).toContain('Nuestra historia');
  });
});
