import { CustomizeColour, CustomizeFinish, CustomizePiece } from './customize-options.const';

/** Foto de `/personaliza` cuando no hay una propia para la combinacion elegida. */
export const CUSTOMIZE_DEFAULT_IMAGE = 'images/home/rc-hero-background.webp';

/**
 * Combinaciones pieza + fornitura con una foto por pigmento en
 * `images/personaliza/<carpeta>/<color>.webp`. Son retoques de color de la foto base, no
 * fotografias de cada pieza: la pantalla las marca como orientativas.
 */
const PREVIEW_FOLDERS: Partial<Record<`${CustomizePiece}-${CustomizeFinish}`, string>> = {
  'earrings-gold': 'earrings-gold',
  'earrings-silver': 'earrings-silver',
};

/** Ruta de la foto retocada, o `null` si se muestra la de siempre (dorada en transparente). */
export function customizePreviewImage(
  piece: CustomizePiece,
  finish: CustomizeFinish,
  colour: CustomizeColour,
): string | null {
  const folder = PREVIEW_FOLDERS[`${piece}-${finish}`];
  // La foto base ya es dorada y transparente: solo ese caso no necesita archivo propio.
  const isBasePhoto = finish === 'gold' && colour === 'transparent';
  return folder && !isBasePhoto ? `images/personaliza/${folder}/${colour}.webp` : null;
}

/** Modelo concreto de una pieza, con su foto. `name` es un nombre propio y no se traduce. */
export interface CustomizeModel {
  readonly key: 'astral' | 'caramelo' | 'ambar' | 'nyx';
  readonly name: string;
  readonly src: string;
  /** Encuadre dentro del marco, cuando centrar recortaria la pieza. */
  readonly imageClass: string;
}

const model = (
  piece: CustomizePiece,
  key: CustomizeModel['key'],
  name: string,
  imageClass = 'object-center',
): CustomizeModel => ({
  key,
  name,
  imageClass,
  src: `images/personaliza/models/${piece}-${key}.webp`,
});

/** Piezas con modelos propios; el primero es el marcado al elegir la pieza. */
export const CUSTOMIZE_MODELS: Partial<Record<CustomizePiece, readonly CustomizeModel[]>> = {
  choker: [
    model('choker', 'astral', 'Astral'),
    model('choker', 'caramelo', 'Caramelo'),
    model('choker', 'ambar', 'Ámbar'),
  ],
  // La foto es vertical y en escritorio el marco es apaisado: centrada cortaria la pieza.
  earcuff: [model('earcuff', 'nyx', 'Nyx', 'object-[center_25%]')],
};
