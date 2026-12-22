/** Un dia del calendario, sin ano: las promociones con fecha se repiten cada ano. */
export interface CalendarDay {
  /** 1 a 12. */
  readonly month: number;
  readonly day: number;
}

export interface Coupon {
  /** En mayusculas y sin espacios: es la forma contra la que se compara lo escrito. */
  readonly code: string;
  readonly percent: number;
  /** Unico dia en que vale. Sin el, vale siempre. */
  readonly onlyOn?: CalendarDay;
}
