import { Product } from '../../models/products/products.model';
import { ToteBag } from '../../../shared/models/totes/tote-bag.model';

/**
 * Las cuatro tote bags de la tienda. Las descripciones describen lo que se ve en cada foto.
 *
 * TODO(D6): el precio (13,95 €, el del frame) y la insignia estan sin confirmar por Ester.
 * Viven aqui y no en la base: la cesta las contrasta con esta lista. Cuando pasen a la tabla
 * `products`, sobran la constante y `toteCartProduct`.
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
    id: 'tarde-pero-yendo',
    name: 'Tarde, pero yendo',
    description: 'Bolsa de tela con un perro salchicha sobre un monopatín.',
    price: 13.95,
    image: { src: 'images/tote/rc-tote-tarde-pero-yendo.webp', width: 800, height: 800 },
  },
  {
    id: 'more-amor',
    name: 'More amor por favor',
    description:
      'Bolsa de tela con rayas rosas y rojas y el lema «More amor por favor», con un corazón.',
    price: 13.95,
    image: { src: 'images/tote/rc-tote-more-amor.webp', width: 800, height: 800 },
  },
  {
    id: 'madri-z',
    name: 'Madri-Z',
    description: 'Bolsa de tela con rayas turquesa y «MADRI-Z» en letras azules.',
    price: 13.95,
    image: { src: 'images/tote/rc-tote-madriz.webp', width: 800, height: 800 },
  },
];

/**
 * La bolsa como linea de cesta. El prefijo evita chocar con un id de la base, y el nombre dice
 * que es una tote bag porque el pedido por WhatsApp solo lleva el nombre.
 */
export function toteCartProduct({ id, name, description, price, image }: ToteBag): Product {
  return {
    id: `tote-${id}`,
    name: `Tote bag ${name}`,
    slug: id,
    description,
    price,
    is_customizable: false,
    badge: null,
    category: null,
    collection: null,
    images: image ? [{ url: image.src, is_primary: true, sort_order: 0 }] : [],
  };
}
