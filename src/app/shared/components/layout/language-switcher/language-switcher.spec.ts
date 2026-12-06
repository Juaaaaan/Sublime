import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  provideZonelessChangeDetection,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoPipe, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { LangDetectorService } from '../../../../core/services/transloco/lang-detector.service';
import { LANG_STORAGE_KEY } from '../../../consts/translations/language.const';
import { TRANSLOCO_CONST_CONFIG } from '../../../consts/translations/transloco.const';
import { LanguageSwitcher } from './language-switcher';

/** Host con contenido traducido, para ver que elegir idioma cambia la pagina sin recargar. */
@Component({
  imports: [LanguageSwitcher, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-language-switcher (langChange)="chosen.push($event)" />
    <p data-testid="copy">{{ 'footer.rights' | transloco }}</p>
  `,
})
class SwitcherHost {
  readonly chosen: string[] = [];
}

function configure(): void {
  TestBed.configureTestingModule({
    imports: [
      LanguageSwitcher,
      SwitcherHost,
      TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG),
    ],
    providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'browser' }],
  });
}

describe('LanguageSwitcher', () => {
  let fixture: ComponentFixture<LanguageSwitcher>;
  let component: LanguageSwitcher;

  const buttons = () =>
    Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
  const byCode = (code: string) =>
    buttons().find((b) => b.textContent!.trim().startsWith(code.toUpperCase()))!;
  /** El codigo visible: el texto propio del boton, sin el resto en `.sr-only`. */
  const visibleCodes = () =>
    buttons().map((b) => {
      const clone = b.cloneNode(true) as HTMLElement;
      clone.querySelector('.sr-only')!.remove();
      return clone.textContent!.trim();
    });

  beforeEach(async () => {
    localStorage.removeItem(LANG_STORAGE_KEY);
    configure();
    await TestBed.compileComponents();

    fixture = TestBed.createComponent(LanguageSwitcher);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.removeItem(LANG_STORAGE_KEY);
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should declare OnPush change detection', () => {
    expect((LanguageSwitcher as unknown as { ɵcmp: { onPush: boolean } }).ɵcmp.onPush).toBeTrue();
  });

  it('should render one control per available language, labelled as a group', () => {
    expect(buttons().length).toBe(2);
    expect(buttons().map((b) => b.textContent!.trim().slice(0, 2))).toEqual(['ES', 'EN']);

    const group = fixture.nativeElement.querySelector('[role="group"]') as HTMLElement;
    expect(group.getAttribute('aria-label')).toBe('Idioma');
  });

  it('should give both language controls the 44px target area of an interactive chip', () => {
    for (const button of buttons()) {
      const classes = button.className.split(/\s+/);
      expect(classes).toContain('after:h-11');
      expect(classes).toContain('h-6');
    }
  });

  // Escenario «Current language is identifiable».
  it('should distinguish the active language and expose it with aria-pressed', async () => {
    expect(component.activeLang()).toBe('es');
    expect(byCode('es').getAttribute('aria-pressed')).toBe('true');
    expect(byCode('en').getAttribute('aria-pressed')).toBe('false');
    // El chip seleccionado cambia de tratamiento, no solo de atributo.
    expect(byCode('es').className).toContain('bg-deep-moss');
    expect(byCode('en').className).toContain('bg-surface-container-low');

    byCode('en').click();
    await fixture.whenStable();

    expect(byCode('en').getAttribute('aria-pressed')).toBe('true');
    expect(byCode('es').getAttribute('aria-pressed')).toBe('false');
    expect(byCode('en').className).toContain('bg-deep-moss');
  });

  // Escenario «Switching language»: el contenido traducido cambia sin recargar.
  it('should change the translated content of the page without a reload', async () => {
    const host = TestBed.createComponent(SwitcherHost);
    await host.whenStable();

    const copy = () => host.nativeElement.querySelector('[data-testid="copy"]') as HTMLElement;
    const control = (code: string) =>
      (Array.from(host.nativeElement.querySelectorAll('button')) as HTMLButtonElement[]).find((b) =>
        b.textContent!.trim().startsWith(code),
      )!;

    expect(copy().textContent!.trim()).toBe('Todos los derechos reservados.');

    control('EN').click();
    await host.whenStable();

    expect(copy().textContent!.trim()).toBe('All rights reserved.');
    expect(host.componentInstance.chosen).toEqual(['en']);
  });

  // Escenario «No literal strings in the markup» aplicado al selector: lo unico escrito
  // son los codigos de idioma, y la etiqueta accesible sigue al idioma activo.
  it('should take every piece of copy from the translations', async () => {
    const accessibleLabels = () =>
      buttons().map((b) => b.querySelector('.sr-only')!.textContent!.trim());

    // Con «es» activo, el control de «es» anuncia su estado y el otro, la accion.
    expect(accessibleLabels()).toEqual(['español, seleccionado', 'cambiar a inglés']);

    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();

    expect(accessibleLabels()).toEqual(['switch to Spanish', 'English, selected']);
    const group = fixture.nativeElement.querySelector('[role="group"]') as HTMLElement;
    expect(group.getAttribute('aria-label')).toBe('Language');
    // El codigo visible no pasa por i18n y no cambia con el idioma.
    expect(visibleCodes()).toEqual(['ES', 'EN']);
  });

  /**
   * SC 2.5.3 «Label in Name»: el nombre accesible tiene que **empezar** por el texto
   * visible, porque quien maneja el sitio por voz dice «pulsa ES». El codigo iba
   * `aria-hidden` y el nombre era «Cambiar a español», que no lo contiene: ese control no
   * se podia accionar por voz.
   */
  it('should start the accessible name of each control with its visible code', async () => {
    const names = () => buttons().map((b) => b.textContent!.replace(/\s+/g, ' ').trim());

    expect(names()[0].startsWith('ES')).withContext(names()[0]).toBeTrue();
    expect(names()[1].startsWith('EN')).withContext(names()[1]).toBeTrue();
    // Ningun codigo visible queda oculto a las tecnologias de asistencia.
    expect(buttons().some((b) => b.querySelector('[aria-hidden="true"]'))).toBeFalse();

    byCode('en').click();
    await fixture.whenStable();

    expect(names()[0].startsWith('ES')).withContext(names()[0]).toBeTrue();
    expect(names()[1].startsWith('EN')).withContext(names()[1]).toBeTrue();
  });

  /**
   * El control del idioma activo no ofrece un cambio: anunciar «cambiar a español» con
   * `aria-pressed="true"` se contradice. Dice su idioma y su estado.
   */
  it('should announce the active control as selected instead of as an action', async () => {
    expect(byCode('es').querySelector('.sr-only')!.textContent!.trim()).toBe(
      'español, seleccionado',
    );
    expect(byCode('en').querySelector('.sr-only')!.textContent!.trim()).toBe('cambiar a inglés');

    byCode('en').click();
    await fixture.whenStable();

    // Elegir «en» cambia tambien el idioma de las propias etiquetas.
    expect(byCode('en').querySelector('.sr-only')!.textContent!.trim()).toBe('English, selected');
    expect(byCode('es').querySelector('.sr-only')!.textContent!.trim()).toBe('switch to Spanish');
  });

  /**
   * El codigo visible no repite `text-label-sm` —ya viene de `CHIP_BASE_CLASSES`— ni
   * sobrescribe el `tracking-label` del chip con `tracking-eyebrow`, que dejaba a estos
   * dos como los unicos chips del sitio con otro tracking.
   */
  it('should not override the typography the chip already brings', () => {
    for (const control of buttons()) {
      const wrappers = Array.from(control.querySelectorAll('span')).filter(
        (span) => !span.classList.contains('sr-only'),
      );

      expect(wrappers).toEqual([]);
      expect(control.className).toContain('tracking-label');
      expect(control.className).not.toContain('tracking-eyebrow');
    }
  });

  it('should keep the active language when its own control is pressed again', async () => {
    const emitted: string[] = [];
    component.langChange.subscribe((lang) => emitted.push(lang));

    byCode('es').click();
    await fixture.whenStable();

    expect(component.activeLang()).toBe('es');
    expect(emitted).toEqual([]);
  });

  // Escenario «Choice survives a reload»: segundo arranque del servicio, con el TestBed
  // reiniciado, y el idioma activo sale de lo que quedo guardado.
  it('should restore the chosen language on a second boot of the service', async () => {
    byCode('en').click();
    await fixture.whenStable();
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe('en');

    TestBed.resetTestingModule();
    configure();
    await TestBed.compileComponents();

    // Lo que hace `provideAppInitializer` en cada arranque de la aplicacion.
    TestBed.inject(LangDetectorService).detect();
    const reloaded = TestBed.createComponent(LanguageSwitcher);
    await reloaded.whenStable();

    const pressed = (Array.from(reloaded.nativeElement.querySelectorAll('button')) as HTMLElement[])
      .filter((b) => b.getAttribute('aria-pressed') === 'true')
      .map((b) => b.textContent!.trim().slice(0, 2));

    expect(reloaded.componentInstance.activeLang()).toBe('en');
    expect(pressed).toEqual(['EN']);
  });
});
