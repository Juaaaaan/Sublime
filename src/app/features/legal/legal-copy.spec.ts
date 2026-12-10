import en from '../../../../public/i18n/en.json';
import es from '../../../../public/i18n/es.json';

/**
 * Las tres paginas legales no pueden prometer plazos ni inmediatez que el codigo no cumple. El
 * resto de palabras prohibidas viven en `privacy.spec.ts` y `terms.spec.ts`.
 */
describe('legal copy', () => {
  const forbidden = ['24 h', '24 horas', '24 hours', 'inmediata', 'immediate'];

  const texts = (node: unknown): string[] =>
    typeof node === 'string'
      ? [node]
      : node && typeof node === 'object'
        ? Object.values(node).flatMap(texts)
        : [];

  it('should not promise 24 hours or immediacy in legalNotice, privacy or terms, in es and en', () => {
    for (const [lang, file] of [
      ['es', es],
      ['en', en],
    ] as const) {
      const dictionary = file as Record<string, unknown>;
      const all = ['legalNotice', 'privacy', 'terms'].flatMap((key) => texts(dictionary[key]));
      expect(all.length).withContext(lang).toBeGreaterThan(60);
      for (const text of all) {
        for (const word of forbidden) {
          expect(text.toLowerCase().includes(word))
            .withContext(`${lang}: "${word}" in "${text}"`)
            .toBeFalse();
        }
      }
    }
  });
});
