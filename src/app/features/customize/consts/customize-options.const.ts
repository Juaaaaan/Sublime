/** Opciones de `/personaliza`. La etiqueta visible se traduce con `customize.<grupo>.<clave>`. */

export const CUSTOMIZE_CATEGORIES = ['jewellery', 'accessories'] as const;

export type CustomizeCategory = (typeof CUSTOMIZE_CATEGORIES)[number];

/** Piezas de cada categoria (`customize.pieces`). La primera es la marcada al elegirla. */
export const CUSTOMIZE_PIECES = {
  jewellery: ['earrings', 'pendants', 'choker', 'bracelets', 'earcuff', 'headpieces'],
  accessories: ['keyring'],
} as const satisfies Record<CustomizeCategory, readonly string[]>;

export type CustomizePiece = (typeof CUSTOMIZE_PIECES)[CustomizeCategory][number];

/** Fornituras (`customize.finishes`). La muestra es decorativa. */
export const CUSTOMIZE_FINISHES = [
  { key: 'gold', swatchClass: 'bg-finish-gold' },
  { key: 'silver', swatchClass: 'bg-finish-silver' },
] as const;

export type CustomizeFinish = (typeof CUSTOMIZE_FINISHES)[number]['key'];

/** La opcion sin pigmento (`customize.colours.transparent`), marcada de entrada. */
export const CUSTOMIZE_CLEAR_COLOUR = {
  key: 'transparent',
  swatchClass: 'bg-surface-container-lowest border-dashed',
} as const;

/**
 * Carta de mica por familias (`customize.families` y `customize.colours`). `pigment` es el nombre
 * original del pigmento: es un nombre propio y no se traduce.
 */
export const CUSTOMIZE_COLOUR_FAMILIES = [
  {
    key: 'greens',
    colours: [
      { key: 'paleGreen', pigment: 'Pale Green', swatchClass: 'bg-mica-pale-green' },
      { key: 'goldenGreen', pigment: 'Golden Green', swatchClass: 'bg-mica-golden-green' },
      { key: 'appleGreen', pigment: 'Apple Green', swatchClass: 'bg-mica-apple-green' },
      { key: 'grassGreen', pigment: 'Green Grass', swatchClass: 'bg-mica-grass-green' },
      { key: 'darkGreen', pigment: 'Dark Green', swatchClass: 'bg-mica-dark-green' },
    ],
  },
  {
    key: 'bluesPurples',
    colours: [
      { key: 'pureBlue', pigment: 'Pure Blue', swatchClass: 'bg-mica-pure-blue' },
      { key: 'goldOrchid', pigment: 'Gold Orchid', swatchClass: 'bg-mica-gold-orchid' },
      { key: 'brilliantBlue', pigment: 'Brilliant Blue', swatchClass: 'bg-mica-brilliant-blue' },
      { key: 'deepBlue', pigment: 'Deep Blue', swatchClass: 'bg-mica-deep-blue' },
      { key: 'powderBlue', pigment: 'Powder Blue', swatchClass: 'bg-mica-powder-blue' },
      { key: 'pastelPurple', pigment: 'Pastel Purple', swatchClass: 'bg-mica-pastel-purple' },
      { key: 'losPurple', pigment: 'Los Purple', swatchClass: 'bg-mica-los-purple' },
    ],
  },
  {
    key: 'pinksReds',
    colours: [
      { key: 'lightPink', pigment: 'Light Pink', swatchClass: 'bg-mica-light-pink' },
      { key: 'rosePink', pigment: 'Rose Pink', swatchClass: 'bg-mica-rose-pink' },
      { key: 'tenderPink', pigment: 'Tender Pink', swatchClass: 'bg-mica-tender-pink' },
      { key: 'purpleRed', pigment: 'Purple Red', swatchClass: 'bg-mica-purple-red' },
      { key: 'redBrown', pigment: 'Red Brown', swatchClass: 'bg-mica-red-brown' },
      { key: 'flashViolet', pigment: 'Flash Violet', swatchClass: 'bg-mica-flash-violet' },
    ],
  },
  {
    key: 'yellowsBrowns',
    colours: [
      { key: 'lemonYellow', pigment: 'Lemon Yellow', swatchClass: 'bg-mica-lemon-yellow' },
      { key: 'orangeYellow', pigment: 'Orange Yellow', swatchClass: 'bg-mica-orange-yellow' },
      { key: 'gold', pigment: 'Gold', swatchClass: 'bg-mica-gold' },
      { key: 'royalGold', pigment: 'Royal Gold', swatchClass: 'bg-mica-royal-gold' },
      { key: 'orangeRed', pigment: 'Orange Red', swatchClass: 'bg-mica-orange-red' },
      { key: 'coffee', pigment: 'Coffee', swatchClass: 'bg-mica-coffee' },
      { key: 'brownBlack', pigment: 'Brown Black', swatchClass: 'bg-mica-brown-black' },
      { key: 'redWine', pigment: 'Red Wine', swatchClass: 'bg-mica-red-wine' },
    ],
  },
  {
    key: 'silversBlacks',
    colours: [
      { key: 'zinc', pigment: 'Zinc', swatchClass: 'bg-mica-zinc' },
      { key: 'pansyExtract', pigment: 'Pansy Extract', swatchClass: 'bg-mica-pansy-extract' },
      { key: 'silverBlack', pigment: 'Silver Black', swatchClass: 'bg-mica-silver-black' },
      { key: 'carbonBlack', pigment: 'Carbon Black', swatchClass: 'bg-mica-carbon-black' },
    ],
  },
] as const;

export type CustomizeColourFamily = (typeof CUSTOMIZE_COLOUR_FAMILIES)[number]['key'];

export type CustomizeColour =
  | (typeof CUSTOMIZE_CLEAR_COLOUR)['key']
  | (typeof CUSTOMIZE_COLOUR_FAMILIES)[number]['colours'][number]['key'];

/** Familias a la vista (12 colores); las demas (18) van plegadas. */
export const CUSTOMIZE_VISIBLE_FAMILIES = 2;
