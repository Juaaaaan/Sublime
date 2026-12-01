import { CareIconId } from './care-icons.const';

/**
 * Las tres lineas de producto de `/cuidados` (D-3 de `care-times-update`) como **datos**: los
 * tres `<article>` del frame son estructuralmente identicos, asi que hay un componente y una
 * lista. Retirar una linea (P-6) es borrar una entrada.
 *
 * ⚠️ **Plazos sin verificar** (P-1): los da el frame, que escribio la IA de Stitch, no Ester.
 * Cambiar uno es cambiar un numero aqui; el texto traducido no lleva cifras.
 */
export type CareLineId = 'resin' | 'wire' | 'totes';

export interface CareTip {
  readonly id: string;
  readonly icon: CareIconId;
}

export interface CareLine {
  readonly id: CareLineId;
  /** Plazo de fabricacion en dias laborables. */
  readonly days: { readonly min: number; readonly max: number };
  /** Plazo maximo ampliado («hasta 7 dias...»); solo las tote bags. */
  readonly maxDaysNote?: number;
  /** Cuatro consejos de cuidado. */
  readonly tips: readonly CareTip[];
}

export const CARE_LINES: readonly CareLine[] = [
  {
    id: 'resin',
    days: { min: 3, max: 5 },
    tips: [
      { id: 'sun', icon: 'sun' },
      { id: 'chemicals', icon: 'spray' },
      { id: 'water', icon: 'waves' },
      { id: 'cleaning', icon: 'sparkles' },
    ],
  },
  {
    id: 'wire',
    days: { min: 2, max: 4 },
    tips: [
      { id: 'pull', icon: 'forbidden' },
      { id: 'sleep', icon: 'bed' },
      { id: 'humidity', icon: 'dry-drop' },
      { id: 'polish', icon: 'wand' },
    ],
  },
  {
    id: 'totes',
    days: { min: 2, max: 3 },
    maxDaysNote: 7,
    tips: [
      { id: 'inside_out', icon: 'turn' },
      { id: 'detergent', icon: 'droplets' },
      { id: 'air_dry', icon: 'wind' },
      { id: 'iron', icon: 'iron' },
    ],
  },
];

/** Claves de i18n de la pagina, construidas en un solo sitio (`care.<...segmentos>`). */
export function careKey(...segments: string[]): string {
  return ['care', ...segments].join('.');
}

/** Campos de texto de cada linea (`care.lines.<id>.<campo>`). */
export const CARE_LINE_FIELDS = [
  'badge',
  'title',
  'subtitle',
  'description',
  'detail',
  'care_title',
  'final_tip',
] as const;

/** Todas las claves que construyen las lineas, para el spec de paridad de idiomas. */
export function careLineKeys(line: CareLine): string[] {
  return [
    ...CARE_LINE_FIELDS.map((field) => careKey('lines', line.id, field)),
    ...line.tips.flatMap((tip) => [
      careKey('lines', line.id, 'tips', tip.id, 'title'),
      careKey('lines', line.id, 'tips', tip.id, 'text'),
    ]),
  ];
}
