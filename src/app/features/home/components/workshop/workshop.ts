import { NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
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
  styleUrl: './workshop.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Workshop {
  readonly frames = WORKSHOP_FRAMES;
  readonly frameBase = WORKSHOP_FRAME_BASE_CLASSES;
  readonly ctas = WORKSHOP_CTAS;

  /** Foto del relato que toca ensenar. En la rejilla no se nota. */
  protected readonly active = signal(0);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      // Una linea al 60 % de la ventana: los pasos son contiguos, asi que la cruza uno solo.
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              this.active.set(Number((entry.target as HTMLElement).dataset['step']));
            }
          }
        },
        { rootMargin: '-60% 0px -40% 0px' },
      );
      host.querySelectorAll('[data-step]').forEach((step) => observer.observe(step));
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
