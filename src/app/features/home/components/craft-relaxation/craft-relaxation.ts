import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { CRAFT_LINK_CLASSES, CRAFT_STEPS } from '../../consts/craft-relaxation.const';

/**
 * «El oficio como calma» —«Craft as Relaxation»—: **seccion 6 del frame WEB**
 * `09d998926bb6412db558fd5451572a06` (tabla «6. Craft as Relaxation» de
 * `openspec/changes/home-redesign/design.md`).
 *
 * Rejilla **6/6**: columna de texto con antecabeza, h2 de 48px, cita en italica, cuerpo, una
 * lista de proceso numerada (01, 02) y un enlace; columna de imagen en `aspect-4/3`.
 *
 * **Sustituye a `Manifesto` con otro nombre**, igual que `Manifesto` sustituyo a `BrandStory`:
 * aquella seccion se construyo contra la pantalla «Nueva Propuesta» y era otra cosa —tres
 * tarjetas de valores con iconos en linea—, de modo que no queda ni una pieza que reutilizar.
 * Mantener el nombre `Manifesto` para una seccion titulada «El oficio como calma» obligaria a
 * abrir el fichero para saber que contiene.
 *
 * `RouterLink` entra en `imports` a proposito: sin el, `routerLink` en la plantilla es un
 * atributo inerte y el ancla se queda sin `href`, que es el fallo que la tarea 2.2 arreglo en
 * el hero. Hay un test que lo defiende.
 */
@Component({
  selector: 'app-craft-relaxation',
  imports: [NgOptimizedImage, RouterLink, TranslocoPipe],
  templateUrl: './craft-relaxation.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CraftRelaxation {
  /**
   * Los dos pasos llegan de una constante y no de una entrada: son contenido fijo del frame,
   * igual que las cifras del hero, no una configuracion de quien monta la portada.
   */
  readonly steps = CRAFT_STEPS;

  readonly linkClasses = CRAFT_LINK_CLASSES;
}
