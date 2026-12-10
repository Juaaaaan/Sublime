import {
  ChangeDetectionStrategy,
  Component,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../consts/translations/transloco.const';
import { LegalPage } from './legal-page';

@Component({
  imports: [LegalPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-legal-page [title]="title()" [intro]="intro()" [updated]="updated()">
      <section data-projected>Contenido</section>
    </app-legal-page>
  `,
})
class Host {
  title = signal('Titulo de prueba');
  intro = signal<string | undefined>('Entradilla de prueba');
  updated = signal('2026-12-07');
}

describe('LegalPage', () => {
  let fixture: ComponentFixture<Host>;
  const el = () => fixture.nativeElement as HTMLElement;

  function mount(lang: 'es' | 'en') {
    TestBed.configureTestingModule({
      imports: [Host, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection()],
    });
    TestBed.inject(TranslocoService).setActiveLang(lang);
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
  }

  it('should render a single h1 with the title and the intro', () => {
    mount('es');
    expect(el().querySelectorAll('h1').length).toBe(1);
    expect(el().querySelector('h1')?.textContent?.trim()).toBe('Titulo de prueba');
    expect(el().textContent).toContain('Entradilla de prueba');
  });

  it('should format the date in Spanish', () => {
    mount('es');
    expect(el().textContent).toContain('Última actualización: 7 de diciembre de 2026');
  });

  it('should format the date in English', () => {
    mount('en');
    expect(el().textContent).toContain('Last updated: December 7, 2026');
  });

  it('should project the content', () => {
    mount('es');
    expect(el().querySelector('[data-projected]')?.textContent).toBe('Contenido');
  });

  it('should omit the intro when there is none', () => {
    mount('es');
    fixture.componentInstance.intro.set(undefined);
    fixture.detectChanges();
    expect(el().textContent).not.toContain('Entradilla de prueba');
  });

  it('should fall back to the raw value for an invalid date', () => {
    mount('es');
    fixture.componentInstance.updated.set('no-es-fecha');
    fixture.detectChanges();
    expect(el().textContent).toContain('Última actualización: no-es-fecha');
  });

  it('should be a block host', () => {
    mount('es');
    expect(el().querySelector('app-legal-page')?.classList.contains('block')).toBeTrue();
  });
});
