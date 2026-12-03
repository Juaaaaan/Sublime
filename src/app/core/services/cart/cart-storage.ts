import { CartItem, StoredCart } from '../../../shared/models/cart/cart.model';

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number => Number.isInteger(value) && Number(value) >= 1;

const hasStrings = (value: Fields, ...keys: string[]): boolean =>
  keys.every((key) => typeof value[key] === 'string');

const isNullOr = (value: unknown, ...keys: string[]): boolean =>
  value === null || (isObject(value) && hasStrings(value, ...keys));

function isProduct(value: unknown): boolean {
  if (!isObject(value)) return false;
  const { price, images } = value;
  return (
    hasStrings(value, 'id', 'name', 'slug', 'description') &&
    typeof price === 'number' &&
    Number.isFinite(price) &&
    price >= 0 &&
    typeof value['is_customizable'] === 'boolean' &&
    (value['badge'] === null || typeof value['badge'] === 'string') &&
    isNullOr(value['category'], 'name', 'slug') &&
    isNullOr(value['collection'], 'name', 'slug') &&
    Array.isArray(images) &&
    images.every((image) => isObject(image) && hasStrings(image, 'url'))
  );
}

function isLine(value: unknown): value is CartItem {
  return (
    isObject(value) &&
    isProduct(value['product']) &&
    isCount(value['quantity']) &&
    isCount(value['max']) &&
    (value['source'] === 'catalogue' || value['source'] === 'stock')
  );
}

/**
 * Lee lo guardado. Lo ilegible o con forma inesperada devuelve `null` y se descarta entero: lo
 * escribe esta web, asi que un dato a medias significa que no se puede confiar en el resto.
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
  if (!Array.isArray(lines) || !lines.every(isLine)) return null;
  if (new Set(lines.map((line) => line.product.id)).size !== lines.length) return null;

  return {
    lines: lines.map((line) => ({ ...line, quantity: Math.min(line.quantity, line.max) })),
    shipping,
  };
}
