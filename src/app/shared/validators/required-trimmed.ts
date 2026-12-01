import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * `Validators.required` solo rechaza la cadena vacia: «   » lo cruzaba y abria WhatsApp con
 * campos en blanco. `trim()` quita tambien el espacio no separable y los demas espacios
 * Unicode. Conserva la clave `required` para que los mensajes de error no cambien.
 */
export const requiredTrimmed: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  String(control.value ?? '').trim() === '' ? { required: true } : null;
