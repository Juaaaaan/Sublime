import { UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { LangDetectorService } from '../../../../core/services/transloco/lang-detector.service';
import { LANGUAGE_OPTIONS, SupportedLang } from '../../../consts/translations/language.const';
import { Chip } from '../../ui/chip/chip';

/**
 * Selector de idioma de la cabecera (decision D-4 del change `layout-navbar-footer`).
 *
 * No hay nodo de Figma: el archivo es anterior a la decision bilingue, asi que se dibuja
 * con los tokens existentes, en la linea tipografica de los enlaces de la cabecera
 * (12px con `tracking-eyebrow`).
 *
 * Dos controles `ES`/`EN` y no un desplegable: con dos opciones, un desplegable son dos
 * interacciones en lugar de una. Reutiliza `app-chip` en modo interactivo, que ya aporta
 * el `<button>` nativo, el `aria-pressed` y el anillo de foco del sitio.
 *
 * No lleva texto de interfaz propio: «ES» y «EN» son codigos de idioma, y la etiqueta
 * accesible de cada control sale de Transloco.
 */
@Component({
  selector: 'app-language-switcher',
  imports: [Chip, TranslocoPipe, UpperCasePipe],
  templateUrl: './language-switcher.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitcher {
  private transloco = inject(TranslocoService);
  private langDetector = inject(LangDetectorService);

  /** Los dos idiomas servibles, en el orden en que se muestran. */
  readonly options = LANGUAGE_OPTIONS;

  /** Avisa de la eleccion a quien use el selector, p. ej. para plegar el menu pequeno. */
  readonly langChange = output<SupportedLang>();

  /**
   * Idioma activo segun Transloco, no un estado propio: asi el control refleja tambien
   * el idioma que resolvio el detector al arrancar, sin duplicar la fuente de verdad.
   */
  private readonly activeLangChanges = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  readonly activeLang = computed(() => this.activeLangChanges() as SupportedLang);

  /**
   * Activa el idioma elegido y lo recuerda. Volver a pulsar el idioma activo no hace
   * nada: el chip emite `false` al despulsarse, y un sitio no puede quedarse sin idioma.
   */
  choose(lang: SupportedLang): void {
    if (lang === this.activeLang()) {
      return;
    }

    this.langDetector.setLang(lang);
    this.langChange.emit(lang);
  }
}
