import { InjectionToken } from '@angular/core';
import { Coupon } from '../../models/promotions/promotions.model';

/**
 * Reglas de las promociones de la tienda (change `discounts-and-notices`): fuente unica para la
 * cesta, los avisos y el mensaje. Las fechas se miran siempre en hora de Espana, no en la del
 * dispositivo. Nada se valida en servidor: Ester confirma cada pedido.
 */
export const PROMOTIONS_TIME_ZONE = 'Europe/Madrid';

/** Primera compra; se comprueba al confirmar el pedido, no en la web. */
export const WELCOME_COUPON: Coupon = { code: 'BIENVENIDA', percent: 10 };

/** Cumpleanos de Ester. */
export const BIRTHDAY_COUPON: Coupon = {
  code: 'CUMPLESUBLIME',
  percent: 7,
  onlyOn: { month: 1, day: 27 },
};

export const PROMOTIONS: readonly Coupon[] = [WELCOME_COUPON, BIRTHDAY_COUPON];

/** El reloj de las promociones; los tests lo sustituyen. */
export const CLOCK = new InjectionToken<() => Date>('CLOCK', {
  providedIn: 'root',
  factory: () => () => new Date(),
});
