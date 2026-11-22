import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../../consts/translations/transloco.const';
import { FooterComponent } from './footer';

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose the current year', () => {
    expect(component.year).toBe(new Date().getFullYear());
  });

  it('should render the copyright text containing the current year', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain(component.year.toString());
  });

  it('should render the logo link pointing to the home route', () => {
    const el: HTMLElement = fixture.nativeElement;
    const logoLink = el.querySelector<HTMLAnchorElement>('a[href="/"]');
    expect(logoLink).toBeTruthy();
    expect(logoLink!.textContent!.trim()).toBe('Sublime');
  });

  it('should link to /cuidados and /contacto but not to the missing /personaliza page', () => {
    const el: HTMLElement = fixture.nativeElement;
    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('a')).map((a) =>
      a.getAttribute('href'),
    );
    expect(hrefs).toContain('/cuidados');
    expect(hrefs).toContain('/contacto');
    expect(hrefs).not.toContain('/personaliza');
  });

  // El idioma por defecto es `es` desde la decision D2; antes era `en`, y este caso
  // afirmaba ingles solo porque ese era el defecto de los tests.
  it('should render the link labels in the active language', () => {
    const el: HTMLElement = fixture.nativeElement;
    const labels = Array.from(el.querySelectorAll('a')).map((a) => a.textContent!.trim());
    // Idioma por defecto `es` (D2). `Personaliza tu pieza` ya no esta: `develop` retiro
    // el enlace a una pagina que no existe, igual que hizo este change.
    expect(labels).toContain('Cuidados y envíos');
    expect(labels).toContain('Contacto');
  });

  it('should translate the link labels and tagline when the language changes', async () => {
    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    const labels = Array.from(el.querySelectorAll('a')).map((a) => a.textContent!.trim());
    expect(labels).toContain('Care and shipping');
    expect(el.textContent).toContain('Handmade with intention.');
  });
});
