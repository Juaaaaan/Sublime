/** Patrones, topes y asuntos del formulario de contacto (design.md, D-3 y D-4). */

/**
 * `algo@algo.algo`. Mas estricto que `Validators.email` de Angular, que acepta `a@b`,
 * una direccion que no se puede usar.
 *
 * Las etiquetas del dominio **excluyen el punto**, de modo que cada una solo puede terminar
 * donde hay un punto y la expresion no tiene retroceso cuadratico. La primera version usaba
 * `[^\s@]+` para el dominio, que incluye el punto: `a@` seguido de 50 000 puntos y un espacio
 * congelaba el hilo principal 4 segundos, porque el validador corre en cada pulsacion.
 * Una etiqueta vacia (`a@b..co`) tampoco es una direccion.
 */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[^\s@.]{2,}$/;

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

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  // El tope va ANTES de la expresion: una cadena pegada de 50 000 caracteres no debe llegar a ella.
  return trimmed.length <= CONTACT_MAX_LENGTH.email && EMAIL_PATTERN.test(trimmed);
}

/**
 * Topes de longitud. No son un limite documentado de WhatsApp: son prudentes para que la URL,
 * ya codificada (un acento ocupa seis caracteres), no se acerque a longitudes que un navegador
 * o WhatsApp puedan cortar. Se verifica a mano con un mensaje real (tarea 4.4).
 */
export const CONTACT_MAX_LENGTH = {
  name: 80,
  email: 120,
  phone: 20,
  message: 500,
} as const;

/** Lista cerrada de asuntos. La etiqueta visible se traduce con `contact.subjects.<clave>`. */
export const CONTACT_SUBJECT_KEYS = ['general', 'custom', 'workshops', 'totes'] as const;

export type ContactSubjectKey = (typeof CONTACT_SUBJECT_KEYS)[number];
