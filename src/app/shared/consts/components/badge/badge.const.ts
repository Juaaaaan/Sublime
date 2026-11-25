/**
 * Variantes del badge.
 *
 * `counter` existe por el contador del carrito de la cabecera: con `primary` el numero
 * sale en `on-primary-container` (#949e8d sobre #2c3528 = 4.57:1, AA por 0.07) y eso no
 * basta para un dato que es la unica senal de cuanto llevas. `counter` escribe el numero
 * en `on-primary` (blanco, 12.75:1). No se toca `primary`: lo usa `product-card` para su
 * etiqueta «NEW», donde el texto es una palabra y no un dato.
 */
export type BadgeVariant = 'default' | 'primary' | 'secondary' | 'outline' | 'counter';

/**
 * Tamanos del badge.
 *
 * `sm` baja la tipografia a `text-label-xs` (10px), que es el tamano del nodo de la
 * etiqueta de producto. `counter` mantiene el padding estrecho de `sm` pero deja el
 * `text-label-sm` (12px) de la base: 10px es demasiado poco para una cifra que hay que
 * leer de un vistazo, y `md` le daria 16px de padding horizontal, que deforma el disco.
 */
export type BadgeSize = 'sm' | 'md' | 'counter';
