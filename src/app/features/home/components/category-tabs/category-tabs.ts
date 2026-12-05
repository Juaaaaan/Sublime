import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { Chip } from '../../../../shared/components/ui/chip/chip';
import {
  ELEMENT_CARD_BARE_CLASSES,
  ELEMENT_CARD_CLASSES,
  ELEMENT_CARDS,
  ELEMENT_CARD_PHOTO_CLASSES,
  ELEMENT_MEDIA_CLASSES,
  ELEMENT_FILTER_KEYS,
  ELEMENT_TEXT_CLASSES,
  ELEMENT_TEXT_OVER_PHOTO_CLASSES,
  ELEMENT_VEIL_CLASSES,
} from '../../consts/botanical-elements.const';

/**
 * «The Botanical Elements»: **seccion 3 del frame WEB** `09d998926bb6412db558fd5451572a06`
 * (tabla «3. The Botanical Elements» de `openspec/changes/home-redesign/design.md`).
 *
 * Pildoras de filtro mas un mosaico de dos tarjetas de 7 y 5 columnas en `aspect-16/10`, con
 * el texto sobre un degradado encima de la foto.
 *
 * **Se reconstruye y no se borra** (D-1, corregida). Lo que habia antes era la seccion de
 * otra pantalla y arrastraba dos defectos que ahora si se arreglan:
 *
 * - sus dos tarjetas eran `<div [routerLink]>` **enfocables, sin rol de enlace y que no se
 *   activaban con Intro** (WCAG 2.1.1). Aqui son anclas;
 * - no usaba ni una clave de traduccion: las cinco etiquetas y los dos titulos estaban
 *   escritos en la plantilla, en un solo idioma.
 *
 * Conserva el nombre `CategoryTabs` por continuidad con D-1 —habla de la misma seccion—,
 * aunque sus pestanas ya no son pestanas: ver `ELEMENT_FILTER_KEYS` para por que las
 * pildoras son estaticas.
 *
 * Una tarjeta **sin ruta** (tote bags, hasta el change 13) es un `<div>`: ni enfocable ni
 * anunciada como enlace. Con ruta es un ancla de verdad.
 *
 * `RouterLink` entra en `imports` a proposito: sin el, `routerLink` es un atributo inerte y
 * el ancla se queda sin `href`, que es el fallo que la tarea 2.2 arreglo en el hero.
 */
@Component({
  selector: 'app-category-tabs',
  imports: [Chip, NgOptimizedImage, NgTemplateOutlet, RouterLink, TranslocoPipe],
  templateUrl: './category-tabs.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryTabs {
  /** Las cinco pildoras. Contenido fijo del frame, como las cifras del hero. */
  readonly filterKeys = ELEMENT_FILTER_KEYS;

  /** Las dos tarjetas del mosaico, 7 y 5 columnas. La de tote bags aun no enlaza ni tiene foto. */
  readonly cards = ELEMENT_CARDS;

  readonly cardClasses = ELEMENT_CARD_CLASSES;
  readonly bareClasses = ELEMENT_CARD_BARE_CLASSES;
  readonly veilClasses = ELEMENT_VEIL_CLASSES;
  readonly textClasses = ELEMENT_TEXT_CLASSES;
  readonly textOverPhotoClasses = ELEMENT_TEXT_OVER_PHOTO_CLASSES;
  readonly photoClasses = ELEMENT_CARD_PHOTO_CLASSES;
  readonly mediaClasses = ELEMENT_MEDIA_CLASSES;
}
