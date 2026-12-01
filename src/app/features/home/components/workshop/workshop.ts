import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  HERO_CTA_PRIMARY_CLASSES,
  HERO_CTA_SECONDARY_CLASSES,
} from '../../consts/hero.const';
import {
  WORKSHOP_CTAS,
  WORKSHOP_FRAMES,
  WORKSHOP_FRAME_BASE_CLASSES,
} from '../../consts/workshop.const';

/**
 * «En el taller»: **seccion 5 del frame WEB** (tabla «5.» de `design.md`). Cabecera, galeria
 * de cuatro marcos 7/5/5/7 y dos CTA al pie. Las desviaciones del frame estan en
 * `workshop.const.ts`: sin enlace a Instagram, sin fotos, CTA a paginas que existen.
 *
 * Los CTA reutilizan las cadenas del hero: `app-button` renderiza un `<button>` y no puede
 * llevar `href`, y no hay un tercer sitio donde copiar esa forma.
 */
@Component({
  selector: 'app-workshop',
  imports: [RouterLink, TranslocoPipe],
  templateUrl: './workshop.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Workshop {
  readonly frames = WORKSHOP_FRAMES;
  readonly frameBase = WORKSHOP_FRAME_BASE_CLASSES;
  readonly ctas = WORKSHOP_CTAS.map((cta) => ({
    ...cta,
    classes: cta.variant === 'primary' ? HERO_CTA_PRIMARY_CLASSES : HERO_CTA_SECONDARY_CLASSES,
  }));
}
