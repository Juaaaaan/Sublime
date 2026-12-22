import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { BIRTHDAY_COUPON } from '../../consts/promotions/promotions.const';
import { PromoCode } from '../promo-code/promo-code';

/**
 * Barra de aviso del cumpleanos. Va en el flujo, al principio de `<main>`, para no cambiar el
 * alto de la cabecera. Quien la monta decide si hoy toca.
 */
@Component({
  selector: 'app-birthday-bar',
  imports: [PromoCode, RouterLink, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      class="flex flex-wrap items-center justify-center gap-x-md gap-y-xs bg-secondary-container px-sm py-xs text-center text-on-secondary-container"
      [attr.aria-label]="'birthday.bar.label' | transloco"
    >
      <p class="text-body-sm font-semibold">
        {{ 'birthday.bar.message' | transloco: { percent: coupon.percent } }}
      </p>
      <app-promo-code [code]="coupon.code" />
      <a
        routerLink="/carrito"
        class="inline-flex min-h-11 items-center text-body-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {{ 'birthday.bar.cartLink' | transloco }}
      </a>
    </section>
  `,
})
export class BirthdayBar {
  protected readonly coupon = BIRTHDAY_COUPON;
}
