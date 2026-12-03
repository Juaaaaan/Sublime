import { CartItem, StoredCart } from '../../../shared/models/cart/cart.model';
import { Product, ProductImage } from '../../../shared/models/products/products.model';

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number => Number.isInteger(value) && Number(value) >= 1;

const isPrice = (value: unknown): value is number => Number.isFinite(value) && Number(value) >= 0;

const textOr = <T>(value: unknown, fallback: T): string | T =>
  typeof value === 'string' ? value : fallback;

const isImage = (value: unknown): value is ProductImage =>
  isObject(value) && typeof value['url'] === 'string';

function readNamed(value: unknown): { name: string; slug: string } | null {
  if (!isObject(value) || typeof value['name'] !== 'string') return null;
  return { ...value, name: value['name'], slug: textOr(value['slug'], '') };
}

/**
 * Solo se exige lo que la cesta no puede suplir: identificador, nombre y precio. El resto puede
 * venir a `null` de la base (`description`, `is_customizable`) y se rellena.
 */
function readProduct(value: unknown): Product | null {
  if (!isObject(value)) return null;
  const { id, name, price, images } = value;
  if (typeof id !== 'string' || typeof name !== 'string' || !isPrice(price)) return null;

  return {
    ...value,
    id,
    name,
    price,
    slug: textOr(value['slug'], ''),
    description: textOr(value['description'], ''),
    is_customizable: value['is_customizable'] === true,
    badge: textOr(value['badge'], null),
    category: readNamed(value['category']),
    collection: readNamed(value['collection']),
    images: Array.isArray(images) ? images.filter(isImage) : [],
  };
}

function readLine(value: unknown): CartItem | null {
  if (!isObject(value)) return null;
  const { quantity, max, source } = value;
  const product = readProduct(value['product']);
  if (!product || !isCount(quantity) || !isCount(max)) return null;
  if (source !== 'catalogue' && source !== 'stock') return null;

  return { product, quantity: Math.min(quantity, max), max, source };
}

/**
 * Lee lo guardado. Si el conjunto es ilegible devuelve `null`; una linea con forma inesperada, o
 * repetida, se descarta sola y las demas se conservan.
 */
export function parseStoredCart(raw: string | null): StoredCart | null {
  if (raw === null) return null;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!isObject(data)) return null;
  const { lines, shipping } = data;
  if (shipping !== 'mainland' && shipping !== 'hand') return null;
  if (!Array.isArray(lines)) return null;

  const byProduct = new Map<string, CartItem>();
  for (const line of lines.map(readLine)) {
    if (line && !byProduct.has(line.product.id)) byProduct.set(line.product.id, line);
  }

  return { lines: [...byProduct.values()], shipping };
}
