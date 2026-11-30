import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  HERO_CTA_PRIMARY_CLASSES,
  HERO_CTA_SECONDARY_CLASSES,
  HERO_STATS,
} from '../../consts/hero.const';

/**
 * Hero de la portada: seccion 1 del frame `3:2905` (tabla «1. Hero» de
 * `openspec/changes/home-redesign/design.md`).
 *
 * Composicion asimetrica —texto en 7 columnas, mosaico visual en 5— en lugar del 50/50
 * anterior, con antecabeza en pildora, titular, entradilla, dos CTA y tres cifras.
 *
 * **`RouterLink` entra en `imports` a proposito, y hay un test que lo defiende.** Sin el,
 * `routerLink` en la plantilla es un atributo inerte: el ancla se queda sin `href` y no navega
 * ni con raton ni con teclado. Era el estado real de este componente antes de la tarea 2.2, y
 * los CTA eran `app-button` con un `output` que nadie disparaba.
 */
@Component({
  selector: 'app-hero',
  imports: [NgOptimizedImage, RouterLink, TranslocoPipe],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  /**
   * Las cifras llegan de una constante y no de una entrada: son contenido fijo del frame,
   * no una configuracion de quien monta el hero. Si manana salen de Supabase, cambia esto y
   * no la plantilla.
   */
  readonly stats = HERO_STATS;

  readonly primaryCtaClasses = HERO_CTA_PRIMARY_CLASSES;
  readonly secondaryCtaClasses = HERO_CTA_SECONDARY_CLASSES;
}
