import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas de navegador. Cubren lo que ni los tests unitarios ni `test:ssr` pueden ver:
 * errores de consola, avisos de hidratacion, recorrido con teclado y persistencia de
 * preferencias entre recargas.
 *
 * Dos decisiones del change `e2e-playwright` que conviene conocer al leer esto:
 *
 * - `channel: 'chrome'` usa el Chrome instalado en la maquina en lugar de descargar
 *   navegadores (entre 500 MB y 1 GB). Es una decision de espacio en disco, con un coste:
 *   la version del navegador es la de cada maquina, no una fijada por el proyecto. Para
 *   consola, teclado y persistencia da igual; para comparar capturas pixel a pixel no
 *   serviria, y ese seria el momento de fijar un Chromium propio.
 * - El servidor es el SSR **construido**, no `ng serve`: es lo que se despliega, y es lo
 *   unico que prerenderiza. Por eso `test:e2e` necesita un `npm run build` antes, igual
 *   que `test:ssr`.
 */
export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e-results',
  fullyParallel: false,
  forbidOnly: !!process.env['CI'],
  retries: 0,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1280, height: 900 } },
    },
  ],
  webServer: {
    command: 'npm run serve:ssr:Sublime',
    url: 'http://localhost:4000',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
