/** `mainland`: envio a la Espana peninsular. `hand`: entrega en mano. */
export type ShippingMethod = 'mainland' | 'hand';

export interface ShippingOption {
  method: ShippingMethod;
  /** Clave de traduccion. */
  label: string;
  price: number;
}
