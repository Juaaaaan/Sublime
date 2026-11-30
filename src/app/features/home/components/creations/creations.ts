import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Chip } from '../../../../shared/components/ui/chip/chip';
import { ContentCard } from '../../../../shared/components/ui/content-card/content-card';
import {
  CREATION_LINES,
  CREATIONS_CONTAINER_CLASSES,
  CREATIONS_DESCRIPTION_CLASSES,
  CREATIONS_EYEBROW_CLASSES,
  CREATIONS_GRID_CLASSES,
  CREATIONS_HEADER_CLASSES,
  CREATIONS_MEDIA_CLASSES,
  CREATIONS_SECTION_CLASSES,
  CREATIONS_TAGS_CLASSES,
  CREATIONS_TITLE_CLASSES,
  WORKSHOPS_BAND_CLASSES,
  WORKSHOPS_BODY_CLASSES,
  WORKSHOPS_IMAGE,
  WORKSHOPS_MEDIA_CLASSES,
  WORKSHOPS_NOTE_CLASSES,
  WORKSHOPS_TEXT_CLASSES,
  WORKSHOPS_TITLE_CLASSES,
} from '../../consts/creations.const';

/**
 * «Nuestras Creaciones»: seccion 3 del frame `3:2905` (tabla «3. Nuestras Creaciones» de
 * `openspec/changes/home-redesign/design.md`).
 *
 * Presenta las tres lineas que la tienda vende —joyeria de resina, tote bags y talleres—
 * en una rejilla bento de 12 columnas. Las dos de arriba son la variante `feature` de
 * `app-content-card`; la banda de talleres se compone aqui, en el consumidor, porque no
 * comparte ni fondo, ni composicion, ni tamano de titulo con el primitivo y tendria un solo
 * uso (el porque completo esta en `consts/creations.const.ts`).
 *
 * **Sin un solo enlace (decision D-3)**: ninguna de las tres paginas existe todavia, y hay
 * un test que lo afirma, mas otro en `home.spec.ts` que comprueba que ningun enlace de la
 * portada apunta a una ruta que `app.routes.ts` no declare.
 *
 * Cero cadenas de interfaz en el marcado: todo pasa por Transloco, textos alternativos
 * incluidos, y un test lo afirma cambiando de idioma.
 */
@Component({
  selector: 'app-creations',
  imports: [Chip, ContentCard, NgOptimizedImage, TranslocoPipe],
  templateUrl: './creations.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Creations {
  /** Las dos tarjetas de arriba. Contenido fijo del frame, como las cifras del hero. */
  readonly lines = CREATION_LINES;

  readonly workshopsImage = WORKSHOPS_IMAGE;

  readonly sectionClasses = CREATIONS_SECTION_CLASSES;
  readonly containerClasses = CREATIONS_CONTAINER_CLASSES;
  readonly headerClasses = CREATIONS_HEADER_CLASSES;
  readonly eyebrowClasses = CREATIONS_EYEBROW_CLASSES;
  readonly titleClasses = CREATIONS_TITLE_CLASSES;
  readonly descriptionClasses = CREATIONS_DESCRIPTION_CLASSES;
  readonly gridClasses = CREATIONS_GRID_CLASSES;
  readonly mediaClasses = CREATIONS_MEDIA_CLASSES;
  readonly tagsClasses = CREATIONS_TAGS_CLASSES;
  readonly bandClasses = WORKSHOPS_BAND_CLASSES;
  readonly bandTextClasses = WORKSHOPS_TEXT_CLASSES;
  readonly bandTitleClasses = WORKSHOPS_TITLE_CLASSES;
  readonly bandBodyClasses = WORKSHOPS_BODY_CLASSES;
  readonly bandNoteClasses = WORKSHOPS_NOTE_CLASSES;
  readonly bandMediaClasses = WORKSHOPS_MEDIA_CLASSES;
}
