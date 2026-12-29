import { CustomizeColour, CustomizeFinish, CustomizePiece } from './customize-options.const';

/** Foto de `/personaliza` cuando no hay una propia para la combinacion elegida. */
export const CUSTOMIZE_DEFAULT_IMAGE = 'images/home/rc-hero-background.png';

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
