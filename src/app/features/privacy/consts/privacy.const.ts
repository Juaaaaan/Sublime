import { CART_STORAGE_KEY } from '../../../shared/consts/cart/cart.const';
import { LANG_STORAGE_KEY } from '../../../shared/consts/translations/language.const';
import { THEME_STORAGE_KEY } from '../../../shared/consts/theme/theme.const';

/**
 * Lo que la web guarda en `localStorage`, con la clave **importada de las constantes reales**
 * para que la politica no se desincronice del codigo. Si aparece una clave nueva en el codigo,
 * hay que anadirla aqui y su texto en `privacy.storage.*`.
 */
export const PRIVACY_STORAGE_ITEMS = [
  { key: LANG_STORAGE_KEY, textKey: 'privacy.storage.lang' },
  { key: CART_STORAGE_KEY, textKey: 'privacy.storage.cart' },
  { key: THEME_STORAGE_KEY, textKey: 'privacy.storage.theme' },
] as const;

export const PRIVACY_STORAGE_KEYS: readonly string[] = PRIVACY_STORAGE_ITEMS.map((i) => i.key);

/** Ids de los terceros de la politica; el texto de cada uno es `privacy.thirdParties.<id>`. */
export const PRIVACY_THIRD_PARTIES = [
  'vercel',
  'supabase',
  'googleFonts',
  'whatsapp',
  'instagram',
] as const;

/**
 * Hosts `https://` que `src/index.html` carga o precarga y que la politica nombra bajo «Google
 * Fonts». `e2e/legal-facts.spec.ts` falla si `index.html` apunta a otro host: antes de anadirlo
 * aqui hay que describirlo en `privacy.thirdParties.*`.
 */
export const PRIVACY_INDEX_HOSTS: readonly string[] = ['fonts.googleapis.com', 'fonts.gstatic.com'];
