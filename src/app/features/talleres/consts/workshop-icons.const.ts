/**
 * Trazos propios de los 17 iconos de la pagina, dibujados sobre una rejilla de 24px con linea
 * de 1,5px. Cada valor es el atributo `d` de un unico `<path>`. No se copia ninguna libreria
 * (D-9): anadir un icono es anadir una linea aqui.
 */
export const WORKSHOP_ICONS = {
  palette:
    'M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.2-1.6-.4-1 .1-2.4 1.8-2.4H17a4 4 0 0 0 4-4c0-5-4-10-9-10zM7.5 11h.01M10 7.5h.01M14 7.5h.01',
  spa: 'M12 20c-5 0-8-3-8-8 5 0 8 3 8 8zM12 20c5 0 8-3 8-8-5 0-8 3-8 8zM12 12c-2-1.5-2-5 0-8 2 3 2 6.5 0 8z',
  directions_car: 'M5 16v-5l2-5h10l2 5v5M3 11h18M5 16v3h3v-3M16 16v3h3v-3M7.5 14h.01M16.5 14h.01',
  redeem:
    'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C10 7 8 6.5 8 5s2.5-2 4 2zM12 7c2 0 4-.5 4-2s-2.5-2-4 2z',
  local_shipping:
    'M2 6h12v10H2zM14 9h4l3 3v4h-7M8 17.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM19 17.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  group:
    'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 2.7-5 6-5s6 2 6 5M16 11a2.5 2.5 0 1 0 0-5M17 14c2.5.3 4 2 4 4.5',
  favorite: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z',
  schedule: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  workspace_premium: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.5 13 7 21l5-3 5 3-1.5-8',
  inventory_2: 'M3 5h18v4H3zM5 9v10h14V9M10 13h4',
  chat: 'M4 5h16v11H9l-5 4V5z',
  mail: 'M3 5h18v14H3zM3 7l9 6 9-6',
  expand_more: 'M6 9l6 6 6-6',
  eco: 'M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c2-5 5-8 9-10',
  check_circle: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6',
  cottage: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5',
  calendar_month: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01',
} as const;

export type IconName = keyof typeof WORKSHOP_ICONS;
