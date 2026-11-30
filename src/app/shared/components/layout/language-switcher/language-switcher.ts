import { UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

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
 * No lleva texto de interfaz propio: «ES» y «EN» son codigos de idioma, y el resto del
 * nombre accesible de cada control sale de Transloco.
 */
@Component({
  selector: 'app-language-switcher',
  imports: [Chip, TranslocoPipe, UpperCasePipe],
  templateUrl: './language-switcher.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitcher {
  private langDetector = inject(LangDetectorService);

  /** Avisa de la eleccion a quien use el selector, p. ej. para plegar el menu pequeno. */
  readonly langChange = output<SupportedLang>();

  /**
   * Idioma activo segun `LangDetectorService`, que es la unica puerta del idioma: el que
   * lo activa, el que lo persiste y el que mantiene `<html lang>`. Antes se leia de
   * `transloco.langChanges$` y se escribia por el servicio, asi que habia dos caminos
   * para lo mismo (decision de la revision: una sola puerta).
   */
  readonly activeLang = this.langDetector.activeLang;

  /**
   * Los dos controles, ya resueltos: que clave de etiqueta le toca a cada uno segun si es
   * el idioma activo o no. Se calcula aqui y no en la plantilla para no dejar la eleccion
   * de clave como una expresion condicional en el marcado.
   */
  readonly controls = computed(() =>
    LANGUAGE_OPTIONS.map((option) => {
      const selected = option.code === this.activeLang();

      return {
        code: option.code,
        selected,
        labelKey: selected ? option.selectedKey : option.switchToKey,
      };
    }),
  );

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
