import {
  FREE_SHIPPING_FROM_EUR,
  HAND_DELIVERY_TOWNS,
  SHIPPING_FEE_EUR,
  formatEuro,
  formatEuroRule,
} from '../../../shared/consts/shipping/shipping.const';

/** Los datos de envio ya escritos en el idioma activo, para interpolarlos en los textos. */
export function shippingParams(lang: string): { fee: string; threshold: string; towns: string } {
  return {
    fee: formatEuro(SHIPPING_FEE_EUR, lang),
    threshold: formatEuroRule(FREE_SHIPPING_FROM_EUR, lang),
    towns: new Intl.ListFormat(lang, { style: 'long', type: 'conjunction' }).format(
      HAND_DELIVERY_TOWNS,
    ),
  };
}
