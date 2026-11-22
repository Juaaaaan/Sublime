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
    <p data-testid="copy">{{ 'footer.tagline' | transloco }}</p>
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

    expect(copy().textContent!.trim()).toBe('Hecho a mano con intención.');

    control('EN').click();
    await host.whenStable();

    expect(copy().textContent!.trim()).toBe('Handmade with intention.');
    expect(host.componentInstance.chosen).toEqual(['en']);
  });

  // Escenario «No literal strings in the markup» aplicado al selector: lo unico escrito
  // son los codigos de idioma, y la etiqueta accesible sigue al idioma activo.
  it('should take every piece of copy from the translations', async () => {
    const accessibleLabels = () =>
      buttons().map((b) => b.querySelector('.sr-only')!.textContent!.trim());

    expect(accessibleLabels()).toEqual(['Cambiar a español', 'Cambiar a inglés']);

    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();

    expect(accessibleLabels()).toEqual(['Switch to Spanish', 'Switch to English']);
    const group = fixture.nativeElement.querySelector('[role="group"]') as HTMLElement;
    expect(group.getAttribute('aria-label')).toBe('Language');
    // El codigo visible no pasa por i18n y no cambia con el idioma.
    expect(buttons().map((b) => b.querySelector('[aria-hidden="true"]')!.textContent)).toEqual([
      'ES',
      'EN',
    ]);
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

    // Lo que hace el `APP_INITIALIZER` en cada arranque de la aplicacion.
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
