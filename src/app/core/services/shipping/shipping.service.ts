import { Injectable } from '@angular/core';
import {
  FREE_SHIPPING_FROM_EUR,
  SHIPPING_FEE_EUR,
  roundToCents,
} from '../../../shared/consts/shipping/shipping.const';
import { ShippingMethod, ShippingOption } from '../../../shared/models/shipping/shipping.model';

@Injectable({ providedIn: 'root' })
export class ShippingService {
  readonly options: readonly ShippingOption[] = [
    { method: 'mainland', label: 'shipping.mainland', price: SHIPPING_FEE_EUR },
    { method: 'hand', label: 'shipping.hand', price: 0 },
  ];

  /** Coste del envio: la entrega en mano es gratuita y la peninsular lo es desde el umbral. */
  calculateCost(method: ShippingMethod, subtotal: number): number {
    if (method === 'hand' || this.remainingForFreeShipping(subtotal) === 0) {
      return 0;
    }
    return SHIPPING_FEE_EUR;
  }

  /** Euros que faltan para que el envio peninsular sea gratuito; `0` si ya lo es. */
  remainingForFreeShipping(subtotal: number): number {
    return Math.max(0, roundToCents(FREE_SHIPPING_FROM_EUR - subtotal));
  }
}
