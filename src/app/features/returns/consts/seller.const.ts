import { InjectionToken } from '@angular/core';

export type ReturnShippingPayer = 'customer' | 'shop';

export interface DamageNotice {
  readonly amount: number;
  readonly unit: 'hours' | 'days';
}

/** Datos de quien vende y de las devoluciones. `null` = todavia sin rellenar. */
export interface SellerData {
  readonly legalName: string | null;
  readonly taxId: string | null;
  readonly address: string | null;
  readonly returnsEmail: string | null;
  readonly returnShippingPaidBy: ReturnShippingPayer | null;
  readonly damageNotice: DamageNotice | null;
}

/**
 * **Unico sitio donde rellenar los datos** de `/envios-y-devoluciones` (D-2 de
 * `policy-returns-page`). Decision del usuario, 2026-12-04: mientras un dato no exista se queda
 * en `null` y la pagina dice «Pendiente de rellenar». No se inventa ninguno ni se reutiliza el
 * correo de contacto. Los datos reales no se traducen.
 */
export const SELLER_DATA_PENDING: SellerData = {
  legalName: null,
  taxId: null,
  address: null,
  returnsEmail: null,
  returnShippingPaidBy: null,
  damageNotice: null,
};

/** El componente lee los datos por aqui, para poder probar la pagina vacia y rellena. */
export const SELLER_DATA = new InjectionToken<SellerData>('SELLER_DATA', {
  providedIn: 'root',
  factory: () => SELLER_DATA_PENDING,
});
