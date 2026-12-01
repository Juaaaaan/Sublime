import { expect, test, type ConsoleMessage } from '@playwright/test';
import { ROUTES } from './routes';
import { stubVercelInsights } from './vercel';

/**
 * Consola e hidratacion.
 *
 * Los avisos de hidratacion de Angular (NG0500, NG0505) **solo existen en modo
 * desarrollo**: `npm run build` es produccion y los elimina. Comprobarlos contra el
 * artefacto de produccion daria siempre verde sin significar nada, que es exactamente el
 * tipo de falso positivo que este proyecto ya se ha encontrado dos veces.
 *
 * Por eso esta suite exige un build de desarrollo (`npm run build:dev`) y **falla con un
 * mensaje explicito** si no lo detecta, en lugar de saltarse sola: una comprobacion que se
 * omite en silencio es peor que no tenerla, porque deja creer que paso.
 */

const DEV_MODE_MARKER = 'Angular is running in development mode';
const HYDRATION_CODES = ['NG0500', 'NG0501', 'NG0502', 'NG0503', 'NG0504', 'NG0505', 'NG0506'];

type Captured = { type: string; text: string };


function collect(messages: Captured[]) {
  return (message: ConsoleMessage) => messages.push({ type: message.type(), text: message.text() });
}

test.describe('browser console', () => {
  test.beforeEach(async ({ page }) => {
    await stubVercelInsights(page);
  });

  for (const route of ROUTES) {
    test(`${route.path} loads without console errors`, async ({ page }) => {
      const messages: Captured[] = [];
      const failures: string[] = [];
      page.on('console', collect(messages));
      page.on('pageerror', (error) => failures.push(error.message));

      await page.goto(route.path, { waitUntil: 'networkidle' });

      const errors = messages.filter((m) => m.type === 'error').map((m) => m.text);
      expect(failures, `excepciones sin capturar en ${route.path}`).toEqual([]);
      expect(errors, `errores de consola en ${route.path}`).toEqual([]);
    });
  }

  // Etiquetada `@dev`: necesita un build de desarrollo, asi que `test:e2e` la excluye y
  // `test:e2e:hydration` la ejecuta sola. Si se lanza contra produccion falla con un
  // mensaje explicito en vez de saltarse: una comprobacion omitida en silencio deja
  // creer que paso. Pero una puerta siempre roja se acaba ignorando, que es peor.
  test('@dev hydration runs without mismatch warnings', async ({ page }) => {
    const messages: Captured[] = [];
    page.on('console', collect(messages));

    await page.goto('/', { waitUntil: 'networkidle' });

    const isDevBuild = messages.some((m) => m.text.includes(DEV_MODE_MARKER));
    expect(
      isDevBuild,
      'Los avisos de hidratacion solo se emiten en modo desarrollo. Ejecuta `npm run build:dev` ' +
        'y vuelve a lanzar esta suite: con el build de produccion esta comprobacion no verifica nada.',
    ).toBe(true);

    for (const route of ROUTES) {
      messages.length = 0;
      await page.goto(route.path, { waitUntil: 'networkidle' });

      const hydration = messages.filter((m) => HYDRATION_CODES.some((code) => m.text.includes(code)));
      expect(hydration, `avisos de hidratacion en ${route.path}`).toEqual([]);
    }
  });
});
