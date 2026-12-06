import type { Page } from '@playwright/test';

/**
 * `AnalyticsService` (cargado tras hidratar) inyecta el script de Vercel Analytics, que pide `/_vercel/insights/script.js`.
 * En produccion (Vercel) ese fichero existe; en local, contra `serve:ssr`, no, y el servidor
 * responde con el HTML de la aplicacion: el navegador intenta ejecutarlo como JS y lanza
 * `SyntaxError: Unexpected token '<'`, que `console.spec.ts` cuenta como excepcion de la
 * pagina.
 *
 * Aqui se intercepta la peticion y se devuelve un JS vacio. No oculta ningun fallo del
 * sitio: solo evita el ruido local de un script que fuera de Vercel no existe. No se toca
 * la aplicacion ni la dependencia.
 */
export async function stubVercelInsights(page: Page): Promise<void> {
  await page.route('**/_vercel/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }),
  );
}
