import { ContactSubjectKey } from '../consts/contact-form.const';

export interface ContactFormValue {
  name: string;
  email: string;
  phone: string;
  subject: ContactSubjectKey;
  message: string;
}

/** Etiquetas ya traducidas con las que se escribe el borrador. */
export interface ContactMessageLabels {
  greeting: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

/**
 * Compone el borrador: un saludo, una linea por dato y el mensaje en su propio bloque.
 * `subjectLabel` es la etiqueta traducida del asunto, no la clave interna.
 */
export function composeContactMessage(
  value: ContactFormValue,
  subjectLabel: string,
  labels: ContactMessageLabels,
): string {
  return [
    labels.greeting,
    '',
    `${labels.name}: ${value.name.trim()}`,
    `${labels.email}: ${value.email.trim()}`,
    `${labels.phone}: ${value.phone.trim()}`,
    `${labels.subject}: ${subjectLabel}`,
    '',
    `${labels.message}:`,
    value.message.trim(),
  ].join('\n');
}

/** URL de `wa.me`. El numero llega como argumento: nunca se escribe aqui dentro. */
export function buildWhatsAppUrl(whatsappNumber: string, text: string): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}
