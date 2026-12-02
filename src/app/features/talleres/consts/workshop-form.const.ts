import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Topes de longitud del mensaje. Los mismos que `contact`; no son un limite documentado de WhatsApp. */
export const WORKSHOP_MAX_LENGTH = { name: 80, notes: 500 } as const;

/**
 * Tope tecnico del numero de personas. **99 no es un aforo**: es lo que cabe en dos cifras
 * (el frame ofrecia `max=25`, que seria una afirmacion de aforo: D5).
 */
export const WORKSHOP_PEOPLE_RANGE = { min: 1, max: 99 } as const;

export const WORKSHOP_MODE_KEYS = ['studio', 'home'] as const;
export type WorkshopModeKey = (typeof WORKSHOP_MODE_KEYS)[number];

/** Opcion fija del desplegable que no es un taller del catalogo. */
export const CUSTOM_WORKSHOP_KEY = 'custom';

/** Los ids de los campos, para devolverles el foco y para enfocar el desplegable al reservar. */
export const WORKSHOP_FIELD_IDS = {
  workshop: 'workshop-field-workshop',
  mode: 'workshop-field-mode',
  people: 'workshop-field-people',
  name: 'workshop-field-name',
  notes: 'workshop-field-notes',
} as const;

export type WorkshopField = keyof typeof WORKSHOP_FIELD_IDS;

/** Orden visual del formulario: el foco va al primero de estos que sea invalido. */
export const WORKSHOP_FIELD_ORDER: readonly WorkshopField[] = [
  'workshop',
  'mode',
  'people',
  'name',
  'notes',
];

/** Claves del desplegable de taller: una por taller de la constante, mas `custom`. */
export function buildWorkshopOptionKeys(workshops: readonly { id: string }[]): string[] {
  return [...workshops.map((workshop) => workshop.id), CUSTOM_WORKSHOP_KEY];
}

/** Lista cerrada: `app-select` entrega la cadena del `<option>`, asi que se comprueba que es de la lista. */
export function oneOf(keys: readonly string[], error: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    !control.value || keys.includes(control.value) ? null : { [error]: true };
}

/** Entero de `min` a `max`, sin signo ni decimales ni notacion cientifica. */
export const peopleValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const raw = String(control.value ?? '').trim();
  if (raw === '') return null; // el vacio lo resuelve `requiredTrimmed`
  if (!/^\d+$/.test(raw)) return { people: true };
  const count = Number(raw);
  return count >= WORKSHOP_PEOPLE_RANGE.min && count <= WORKSHOP_PEOPLE_RANGE.max
    ? null
    : { people: true };
};
