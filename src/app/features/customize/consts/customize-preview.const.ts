import { CustomizeColour, CustomizeFinish, CustomizePiece } from './customize-options.const';

/** Foto de `/personaliza` cuando no hay una propia para la combinacion elegida. */
export const CUSTOMIZE_DEFAULT_IMAGE = 'images/home/rc-hero-background.png';

/**
 * Combinaciones pieza + fornitura con una foto por pigmento en
 * `images/personaliza/<carpeta>/<color>.webp`. Son retoques de color de la foto base, no
 * fotografias de cada pieza: la pantalla las marca como orientativas.
 */
const PREVIEW_FOLDERS: Partial<Record<`${CustomizePiece}-${CustomizeFinish}`, string>> = {
  'earrings-gold': 'pendants-gold', // misma foto hasta que haya una de pendientes
  'pendants-gold': 'pendants-gold',
};

/** Ruta de la foto tenida, o `null` si se muestra la de siempre (transparente incluido). */
export function customizePreviewImage(
  piece: CustomizePiece,
  finish: CustomizeFinish,
  colour: CustomizeColour,
): string | null {
  const folder = PREVIEW_FOLDERS[`${piece}-${finish}`];
  return folder && colour !== 'transparent' ? `images/personaliza/${folder}/${colour}.webp` : null;
}
