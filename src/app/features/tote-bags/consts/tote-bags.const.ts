import { ToteBag } from '../models/tote-bag.model';

/**
 * Marcadores de las tote bags. **No son catalogo.**
 *
 * TODO(D6): Ester no ha confirmado que bolsas existen, con que nombre, descripcion, precio,
 * insignia o foto. Cada entrada es relleno: los nombres son genericos a proposito (decision
 * del usuario, 2026-12-01: los del frame de Stitch pueden ser obras o marcas ajenas y no se
 * copian) y los precios son los del frame (9,95 a 15,95 €) solo para que la rejilla tenga
 * cifras que formatear. Cuatro entradas no llevan insignia para ejercitar ese caso. Ninguna
 * lleva foto: la tarjeta pinta el recuadro «Foto proxima».
 *
 * Cuando se cierre D6 y llegue el change 4 (`catalog-data-model`), esta constante se
 * sustituye por la tabla `products` (design D-1); la tarjeta no cambia.
 */
export const TOTE_BAGS: readonly ToteBag[] = [
  {
    id: 'placeholder-01',
    name: 'Diseño de ejemplo 01',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 13.95,
    badge: 'dtf',
  },
  {
    id: 'placeholder-02',
    name: 'Diseño de ejemplo 02',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 12.95,
    badge: 'dtf',
  },
  {
    id: 'placeholder-03',
    name: 'Diseño de ejemplo 03',
    description: 'Bolsa de algodón con estampado de ejemplo.',
    price: 13.95,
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
