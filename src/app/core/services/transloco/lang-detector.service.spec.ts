import { PLATFORM_ID, provideZonelessChangeDetection, REQUEST } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { LANG_STORAGE_KEY } from '../../../shared/consts/translations/language.const';
import { TRANSLOCO_CONST_CONFIG } from '../../../shared/consts/translations/transloco.const';
import { LangDetectorService } from './lang-detector.service';

/**
 * `navigator.languages` vive en `Navigator.prototype`, no en la instancia, asi que el
 * espia va sobre el prototipo. Se resuelve en caliente para no depender de donde lo
 * declare cada navegador.
 */
function stubBrowserLanguages(languages: string[]): void {
  const target = Object.getOwnPropertyDescriptor(navigator, 'languages')
    ? navigator
    : (Object.getPrototypeOf(navigator) as Navigator);

  spyOnProperty(target, 'languages', 'get').and.returnValue(languages);
}

function configure(platform: 'browser' | 'server', acceptLanguage = ''): void {
  TestBed.configureTestingModule({
    imports: [TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
    providers: [
      provideZonelessChangeDetection(),
      { provide: PLATFORM_ID, useValue: platform },
      {
        provide: REQUEST,
        useValue: new Request('http://localhost/', {
          headers: { 'accept-language': acceptLanguage },
        }),
      },
    ],
  });
}

describe('LangDetectorService', () => {
  afterEach(() => {
    localStorage.removeItem(LANG_STORAGE_KEY);
    TestBed.resetTestingModule();
  });

  describe('on the browser platform', () => {
    it('should create', () => {
      configure('browser');
      expect(TestBed.inject(LangDetectorService)).toBeTruthy();
    });

    // Precedencia, rama 1: la preferencia guardada manda sobre el navegador.
    it('should prefer the stored choice over the browser language', () => {
      localStorage.setItem(LANG_STORAGE_KEY, 'en');
      configure('browser');
      stubBrowserLanguages(['es-ES', 'es']);

      TestBed.inject(LangDetectorService).detect();

      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
    });

    // Precedencia, rama 2: sin preferencia guardada decide el navegador.
    it('should use the browser language when nothing is stored', () => {
      configure('browser');
      stubBrowserLanguages(['en-GB', 'en']);

      TestBed.inject(LangDetectorService).detect();

      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
    });

    // Precedencia, rama 3: idioma del navegador que no servimos -> espanol.
    it('should fall back to Spanish when the browser language is not available', () => {
      configure('browser');
      stubBrowserLanguages(['fr-FR']);

      TestBed.inject(LangDetectorService).detect();

      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('es');
    });

    it('should fall back to navigator.language when there is no language list', () => {
      configure('browser');
      stubBrowserLanguages([]);
      const target = Object.getOwnPropertyDescriptor(navigator, 'language')
        ? navigator
        : (Object.getPrototypeOf(navigator) as Navigator);
      spyOnProperty(target, 'language', 'get').and.returnValue('en-US');

      TestBed.inject(LangDetectorService).detect();

      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
    });

    // Un `localStorage` manipulado no debe dejar la aplicacion en un idioma inexistente.
    it('should ignore a stored value that is not an available language', () => {
      localStorage.setItem(LANG_STORAGE_KEY, 'de');
      configure('browser');
      stubBrowserLanguages(['en-GB']);

      TestBed.inject(LangDetectorService).detect();

      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
    });

    // Modo privado o almacenamiento bloqueado: leer lanza y se cae a la deteccion.
    it('should fall back to detection when reading the storage throws', () => {
      configure('browser');
      stubBrowserLanguages(['en-GB']);
      spyOn(localStorage, 'getItem').and.throwError('SecurityError');

      expect(() => TestBed.inject(LangDetectorService).detect()).not.toThrow();
      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
    });

    it('should store the chosen language and activate it', () => {
      configure('browser');

      TestBed.inject(LangDetectorService).setLang('en');

      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
      expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe('en');
    });

    // Cuota llena: escribir lanza, pero el idioma elegido sigue activo en esta sesion.
    it('should keep the chosen language active when writing to the storage throws', () => {
      configure('browser');
      spyOn(localStorage, 'setItem').and.throwError('QuotaExceededError');

      expect(() => TestBed.inject(LangDetectorService).setLang('en')).not.toThrow();
      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
    });
  });

  describe('on the server platform', () => {
    // Escenario «Server rendering without browser storage» del spec.
    it('should use the accept-language header without touching the storage', () => {
      localStorage.setItem(LANG_STORAGE_KEY, 'es');
      configure('server', 'en-GB,en;q=0.9,es;q=0.8');
      const read = spyOn(localStorage, 'getItem').and.callThrough();

      TestBed.inject(LangDetectorService).detect();

      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
      expect(read).not.toHaveBeenCalled();
    });

    it('should fall back to Spanish when there is no usable header', () => {
      configure('server');

      TestBed.inject(LangDetectorService).detect();

      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('es');
    });

    it('should not write to the storage when choosing a language', () => {
      configure('server');
      const write = spyOn(localStorage, 'setItem').and.callThrough();

      TestBed.inject(LangDetectorService).setLang('en');

      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
      expect(write).not.toHaveBeenCalled();
    });
  });

  /**
   * B-1 de la revision de QA: las 5 paginas prerenderizadas declaraban `lang="en"` y
   * servian espanol. Un lector de pantalla elige la voz por ese atributo, asi que
   * pronunciaba el castellano con fonetica inglesa. WCAG 3.1.1, nivel A.
   */
  describe('document language', () => {
    it('should declare the resolved language on the document', () => {
      configure('browser');
      const service = TestBed.inject(LangDetectorService);
      service.detect();

      expect(document.documentElement.lang).toBe(TestBed.inject(TranslocoService).getActiveLang());
    });

    it('should follow an explicit choice', () => {
      configure('browser');
      const service = TestBed.inject(LangDetectorService);
      service.setLang('en');
      expect(document.documentElement.lang).toBe('en');

      service.setLang('es');
      expect(document.documentElement.lang).toBe('es');
    });

    /**
     * Una sola puerta: el selector de la cabecera leia el idioma activo de
     * `transloco.langChanges$` y lo escribia por este servicio, asi que un
     * `setActiveLang()` hecho en cualquier otro sitio —un test, una ruta, un futuro
     * selector— dejaba `<html lang>` apuntando al idioma anterior. El servicio se suscribe
     * una vez a `langChanges$`, de modo que el atributo sigue al idioma activo venga de
     * donde venga.
     */
    it('should follow a setActiveLang() made outside the service', () => {
      configure('browser');
      const service = TestBed.inject(LangDetectorService);
      service.setLang('es');

      TestBed.inject(TranslocoService).setActiveLang('en');

      expect(document.documentElement.lang).toBe('en');
      expect(service.activeLang()).toBe('en');
    });
  });

  /** `activeLang` es lo que consume el selector: no tiene estado propio del idioma. */
  describe('active language signal', () => {
    it('should expose the resolved language and follow every later change', () => {
      configure('browser');
      const service = TestBed.inject(LangDetectorService);
      service.detect();

      expect(service.activeLang()).toBe(TestBed.inject(TranslocoService).getActiveLang());

      service.setLang('en');
      expect(service.activeLang()).toBe('en');

      service.setLang('es');
      expect(service.activeLang()).toBe('es');
    });
  });
});
