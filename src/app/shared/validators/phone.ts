import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Separadores que la gente escribe en un telefono y que no son parte del numero. */
const PHONE_SEPARATORS = /[\s.\-()]/g;

/** Prefijo `+` opcional y de 9 a 15 digitos (E.164). Pendiente de confirmar con Ester. */
export const PHONE_PATTERN = /^\+?\d{9,15}$/;

/** Quita espacios, guiones, puntos y parentesis antes de validar o de enviar. */
export function normalizePhone(value: string): string {
  return value.replace(PHONE_SEPARATORS, '');
}

export function isValidPhone(value: string): boolean {
  return PHONE_PATTERN.test(normalizePhone(value));
}

/** Un campo vacio es valido: la obligatoriedad la pone quien use el validador. */
export const phoneValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  !control.value || isValidPhone(control.value) ? null : { phone: true };
