import { isPlatformBrowser } from '@angular/common';
import { afterNextRender, computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import {
  BIRTHDAY_COUPON,
  CLOCK,
  PROMOTIONS,
  PROMOTIONS_TIME_ZONE,
} from '../../../shared/consts/promotions/promotions.const';
import { roundToCents } from '../../../shared/consts/shipping/shipping.const';
import { CalendarDay, Coupon } from '../../../shared/models/promotions/promotions.model';

interface ShopDate extends CalendarDay {
  readonly isFriday: boolean;
}

function toShopDate(instant: Date): ShopDate {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: PROMOTIONS_TIME_ZONE,
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)!.value;

  return {
    month: Number(part('month')),
    day: Number(part('day')),
    isFriday: part('weekday') === 'Fri',
  };
}

function isValidOn({ onlyOn }: Coupon, date: ShopDate | null): boolean {
  return !onlyOn || (date?.month === onlyOn.month && date.day === onlyOn.day);
}

/**
 * Que promociones existen ahora y que cupon hay puesto. La fecha se lee despues del primer
 * renderizado, para que el cliente hidrate el mismo HTML sin avisos que pinto el servidor, y el
 * cupon vive solo en memoria: sobrevive a la navegacion, no a una recarga.
 */
@Injectable({ providedIn: 'root' })
export class PromotionsService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly clock = inject(CLOCK);
  private readonly today = signal<ShopDate | null>(null);
  private readonly applied = signal<Coupon | null>(null);

  readonly isBirthday = computed(() => {
    const date = this.today();
    return date !== null && isValidOn(BIRTHDAY_COUPON, date);
  });

  readonly isFriday = computed(() => this.today()?.isFriday ?? false);

  /** El cupon puesto, o `null` si no hay ninguno o ya ha pasado su dia. */
  readonly coupon = computed(() => {
    const coupon = this.applied();
    return coupon && isValidOn(coupon, this.today()) ? coupon : null;
  });

  constructor() {
    afterNextRender(() => this.refresh());
  }

  /**
   * Vuelve a mirar el reloj; hay que llamarlo antes de componer un pedido. No debe llamarse
   * durante la hidratacion.
   */
  refresh(): void {
    if (!this.isBrowser) return;
    this.today.set(toShopDate(this.clock()));
  }

  /**
   * Pone el cupon escrito, sin mirar mayusculas ni espacios exteriores, en lugar del que hubiera.
   * `false`, sin cambiar nada, si el codigo no existe o no vale hoy.
   */
  apply(input: string): boolean {
    this.refresh();
    const code = input.trim().toUpperCase();
    const coupon = PROMOTIONS.find((c) => c.code === code);
    if (!coupon || !isValidOn(coupon, this.today())) return false;

    this.applied.set(coupon);
    return true;
  }

  remove(): void {
    this.applied.set(null);
  }

  /** Lo que descuenta el cupon sobre el subtotal de productos (nunca sobre el envio). */
  discountFor(subtotal: number): number {
    const percent = this.coupon()?.percent ?? 0;
    return roundToCents((subtotal * percent) / 100);
  }
}
