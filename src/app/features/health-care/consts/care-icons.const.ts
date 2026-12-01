/**
 * Iconos de la pagina de cuidados (D-5 de `care-times-update`): los 18 del frame que aportan
 * informacion, como **trazos en linea** (viewBox 24, trazo de 1,5, `currentColor`), igual que
 * `home/consts/guarantees.const.ts`. El frame usaba una fuente de iconos; el sistema no la
 * tiene ni la tendra.
 *
 * Los trazos son de la familia Lucide (licencia ISC) y se han comprobado mirando una captura
 * con los 18 juntos: el que no se reconozca se omite de la lista de consejos.
 *
 * Todos son decorativos: siempre van junto a un texto que dice lo mismo.
 */
export const CARE_ICONS = {
  hammer: [
    'm15 12-8.373 8.373a1 1 0 1 1-3-3L12 9',
    'm18 15 4-4',
    'm21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5',
  ],
  hourglass: [
    'M5 22h14',
    'M5 2h14',
    'M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22',
    'M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2',
  ],
  gift: [
    'M20 12v10H4V12',
    'M2 7h20v5H2z',
    'M12 22V7',
    'M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z',
    'M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
  ],
  sun: [
    'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    'M12 2v2',
    'M12 20v2',
    'm4.93 4.93 1.41 1.41',
    'm17.66 17.66 1.41 1.41',
    'M2 12h2',
    'M20 12h2',
    'm6.34 17.66-1.41 1.41',
    'm19.07 4.93-1.41 1.41',
  ],
  spray: [
    'M6 10h8a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z',
    'M8 10V6h5v4',
    'M13 6h3l2 1.5',
    'M20.5 5h.01',
    'M21 8.5h.01',
    'M20.5 12h.01',
  ],
  waves: [
    'M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1',
    'M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1',
    'M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1',
  ],
  sparkles: [
    'M11 3 12.9 8.1 18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z',
    'M19 3v4',
    'M21 5h-4',
    'M5 17v4',
    'M7 19H3',
  ],
  forbidden: ['M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0', 'm4.9 4.9 14.2 14.2'],
  bed: ['M2 4v16', 'M2 8h18a2 2 0 0 1 2 2v10', 'M2 17h20', 'M6 8v9'],
  'dry-drop': ['M12 3s-6 6.5-6 11a6 6 0 0 0 12 0c0-4.5-6-11-6-11z', 'm3 3 18 18'],
  wand: [
    'M15 4V2',
    'M15 16v-2',
    'M8 9h2',
    'M20 9h2',
    'M17.8 11.8 19 13',
    'M17.8 6.2 19 5',
    'm3 21 9-9',
    'M12.2 6.2 11 5',
  ],
  turn: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5'],
  droplets: [
    'M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z',
    'M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97',
  ],
  wind: [
    'M12.8 19.6A2 2 0 1 0 14 16H2',
    'M17.5 8a2.5 2.5 0 1 1 2 4H2',
    'M9.8 4.4A2 2 0 1 1 11 8H2',
  ],
  iron: ['M2 20h20', 'M2 20c0-5 3-9 8-9h6a4 4 0 0 1 4 4v5', 'M9 16h5'],
  truck: [
    'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2',
    'M15 18H9',
    'M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14',
    'M9 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    'M19 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  ],
  'map-pin': [
    'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0',
    'M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  ],
  'package-return': [
    'M3 8 12 3l9 5v8l-9 5-9-5z',
    'M3 8l9 5 9-5',
    'M12 13v8',
    'M7.5 5.5l9 5',
  ],
} as const satisfies Record<string, readonly string[]>;

export type CareIconId = keyof typeof CARE_ICONS;
