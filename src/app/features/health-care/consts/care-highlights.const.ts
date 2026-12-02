import { CareIconId } from './care-icons.const';

/**
 * Banda de tres valores (D-2): se renderiza **una vez**. Colores de la caja de icono
 * **traducidos** del frame: el segundo era `bg-sage-leaf text-white` (2,92:1, bajo el 3:1 de la
 * SC 1.4.11 para un grafico con significado) y pasa a `bg-secondary text-on-secondary` (6,43:1).
 */
export interface CareHighlight {
  readonly id: 'craft' | 'time' | 'pack';
  readonly icon: CareIconId;
  readonly tone: string;
}

export const CARE_HIGHLIGHTS: readonly CareHighlight[] = [
  { id: 'craft', icon: 'hammer', tone: 'bg-deep-moss text-on-primary' },
  { id: 'time', icon: 'hourglass', tone: 'bg-secondary text-on-secondary' },
  { id: 'pack', icon: 'gift', tone: 'bg-surface-variant text-deep-moss' },
];
