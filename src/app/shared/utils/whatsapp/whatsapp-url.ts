/** URL de `wa.me`. El numero llega como argumento: nunca se escribe aqui dentro. */
export function buildWhatsAppUrl(whatsappNumber: string, text: string): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}
