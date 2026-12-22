import { ToteBag } from '../models/tote-bag.model';

/**
 * Las tote bags. **No son el catalogo definitivo.**
 *
 * Dos entradas son disenos reales de la tienda, con su mockup (change `real-photos`); su
 * precio es el del frame, sin confirmar por Ester. El resto son marcadores.
 *
 * TODO(D6): Ester no ha confirmado que bolsas existen, con que nombre, descripcion, precio,
 * insignia o foto. Los nombres de los marcadores son genericos a proposito (decision del
 * usuario, 2026-12-01: los del frame de Stitch pueden ser obras o marcas ajenas y no se
 * copian) y los precios son los del frame (9,95 a 15,95 €) solo para que la rejilla tenga
 * cifras que formatear. Los marcadores no llevan foto: la tarjeta pinta «Foto proxima».
 *
 * Cuando se cierre D6 y llegue el change 4 (`catalog-data-model`), esta constante se
 * sustituye por la tabla `products` (design D-1); la tarjeta no cambia.
 */
export const TOTE_BAGS: readonly ToteBag[] = [
  {
    id: 'ho-ho-hogwarts',
    name: 'Ho-Ho-Hogwarts',
    description: 'Bolsa de tela con un castillo y el texto «Ho-Ho-Hogwarts».',
    price: 13.95,
    badge: 'dtf',
    image: { src: 'images/tote/rc-tote-harry-potter.webp', width: 800, height: 800 },
  },
  {
    id: 'placeholder-02',
    name: 'Diseño de ejemplo 02',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 12.95,
    badge: 'dtf',
  },
  {
    id: 'tarde-pero-yendo',
    name: 'Tarde, pero yendo',
    description: 'Bolsa de tela con un perro salchicha sobre un monopatín.',
    price: 13.95,
    image: { src: 'images/tote/rc-tote-tarde-pero-yendo.webp', width: 800, height: 800 },
  },
  {
    id: 'placeholder-04',
    name: 'Diseño de ejemplo 04',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 9.95,
    badge: 'special',
  },
  {
    id: 'placeholder-05',
    name: 'Diseño de ejemplo 05',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 13.95,
    badge: 'dtf',
  },
  {
    id: 'placeholder-06',
    name: 'Diseño de ejemplo 06',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 15.95,
    badge: 'bestSeller',
  },
  {
    id: 'placeholder-07',
    name: 'Diseño de ejemplo 07',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 12.95,
  },
  {
    id: 'placeholder-08',
    name: 'Diseño de ejemplo 08',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 15.95,
    badge: 'dtf',
  },
  {
    id: 'placeholder-09',
    name: 'Diseño de ejemplo 09',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 15.95,
  },
  {
    id: 'placeholder-10',
    name: 'Diseño de ejemplo 10',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 15.95,
    badge: 'dtf',
  },
  {
    id: 'placeholder-11',
    name: 'Diseño de ejemplo 11',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 15.95,
  },
];
