import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonLinkDirective } from '../../../../shared/components/ui/button/button-link';
import {
  WORKSHOP_CTAS,
  WORKSHOP_FRAMES,
  WORKSHOP_FRAME_BASE_CLASSES,
} from '../../consts/workshop.const';

/**
 * «En el taller»: **seccion 5 del frame WEB** (tabla «5.» de `design.md`). Cabecera, galeria
 * de cuatro marcos 7/5/5/7 y dos CTA al pie. Las desviaciones del frame estan en
 * `workshop.const.ts`: sin enlace a Instagram, CTA a paginas que existen.
 *
 * Los CTA son anclas con la directiva `a[appButton]` y la misma forma `frame` del hero:
 * `app-button` renderiza un `<button>` y no puede llevar `href`.
 */
@Component({
  selector: 'app-workshop',
  imports: [ButtonLinkDirective, NgOptimizedImage, RouterLink, TranslocoPipe],
  templateUrl: './workshop.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Workshop {
  readonly frames = WORKSHOP_FRAMES;
  readonly frameBase = WORKSHOP_FRAME_BASE_CLASSES;
  readonly ctas = WORKSHOP_CTAS;
}
