import { ShippingMethod } from '../../models/shipping/shipping.model';

/** Clave del navegador donde se conserva la cesta (D-2). La version va en la clave. */
export const CART_STORAGE_KEY = 'sublime.cart.v1';

/** Maximo por linea de una pieza que se hace por encargo (`/joyeria`, D-4). */
export const CATALOGUE_LINE_MAX = 10;

export const DEFAULT_SHIPPING_METHOD: ShippingMethod = 'mainland';
