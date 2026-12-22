#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

/**
 * Test de integración del render en servidor.
 *
 * Por qué existe: el fallo que originó este change devolvía **200 en las 5 rutas** mientras
 * servía el cascarón de cliente (`index.csr.html`, ~15 KB) en lugar del prerender (28-41 KB).
 * Un test de humo sobre el código de estado habría pasado todo el tiempo que el servidor
 * estuvo roto. Lo que distingue un render de servidor de un cascarón es el **cuerpo**.
 *
 * Por qué es un script de Node y no un spec de Karma: los specs corren en navegador y no
 * pueden arrancar un proceso ni leer `dist/`. Mismo patrón que `lint:tokens`.
 *
 * Puerto propio y alto a propósito: el 4000 lo puede tener ocupado un `serve:ssr` levantado.
 */

const PORT = 47317;
const SERVER_ENTRY = 'dist/Sublime/server/server.mjs';
const CSR_SHELL = 'dist/Sublime/browser/index.csr.html';
const STARTUP_TIMEOUT_MS = 20_000;

/**
 * Rutas comprobadas, con un texto propio de cada página que solo aparece si hubo render.
 *
 * Los textos van en español porque la precedencia de idioma acaba en `es` (decisiones D-5
 * y D-6 del change `layout-navbar-footer`): el prerender no tiene petición, así que no hay
 * cabecera `accept-language` y las páginas se generan en el idioma por defecto. Antes
 * caían en inglés, y estos marcadores lo afirmaban solo por eso.
 */
const ROUTES = [
  // Dos marcadores de secciones distintas, los dos de i18n y ninguno de la base de datos.
  // «The Celestial Shore» era un nombre de producto de la rejilla de destacados: al retirarla
  // (D-9) este guard se puso en rojo sin que el SSR tuviera nada roto. Un centinela que
  // depende de un dato remoto convierte un cambio de catalogo en un fallo de infraestructura.
  //
  // El segundo marcador era «¿Qué es SUBLIME?», del manifiesto, y quedó colgando al
  // sustituir esa sección por «El oficio como calma» (tarea 3.2): el guard llevaba desde
  // entonces en rojo sin que el SSR tuviera nada roto. Son los dos de secciones que la
  // portada WEB sí tiene.
  { path: '/', markers: ['Intención hecha a mano', 'El oficio como calma'] },
  { path: '/personaliza', markers: ['Personaliza tu pieza', 'Resumen de tu encargo'] },
  { path: '/tote-bags', markers: ['Nuestras tote bags', 'Foto próxima'] },
  { path: '/talleres', markers: ['Experiencias y talleres creativos', 'Sin experiencia previa'] },
  // El <h1> y la entradilla (`collections.title_section.*`): los capitulos vienen de la base y se
  // leen en el navegador, asi que ninguno puede ser marcador. El servidor tampoco puede afirmar
  // que no haya colecciones.
  {
    path: '/colecciones',
    markers: ['Colecciones seleccionadas', 'las formas orgánicas se funden'],
    absent: ['No hay colecciones disponibles'],
  },
  // El <h1> y el párrafo de presentación: los dos de i18n, ninguno de la base de datos.
  { path: '/joyeria', markers: ['Filtrar por categoría', 'escríbenos por WhatsApp para pedirla'] },
  // El <h1> y el párrafo de presentación: los dos de i18n (`stock.hero.*`), ninguno de la base.
  { path: '/stock', markers: ['Stock disponible', 'pulidas y preparadas con mimo'] },
  // La cesta del prerender esta «cargando»: nunca puede afirmar que este vacia.
  { path: '/carrito', markers: ['Tu cesta de pedido', 'Cargando tu cesta'] },
  { path: '/contacto', markers: ['Hablemos', 'Escríbenos por WhatsApp'] },
  // El <h1> y el título de la sección de envío: dos secciones distintas, las dos de i18n.
  {
    path: '/cuidados',
    markers: ['Cuidados y tiempos de creación', 'Tiempos de envío y empaquetado'],
  },
  // Dos apartados de la politica, de i18n: el desistimiento y la garantia legal.
  {
    path: '/envios-y-devoluciones',
    markers: ['Derecho de desistimiento', 'Daños en el transporte y garantía legal'],
  },
  // Dos apartados del aviso, de i18n: el titular y las fotos, textos y marca.
  { path: '/aviso-legal', markers: ['Titular del sitio', 'Fotos, textos y marca'] },
  // Dos apartados de la politica, de i18n: los formularios y los servicios de terceros.
  {
    path: '/politica-de-privacidad',
    markers: ['Qué se guarda en tu navegador', 'Servicios de terceros'],
  },
  // Dos apartados de los terminos, de i18n: como se hace un pedido y el pago.
  {
    path: '/terminos-y-condiciones',
    markers: ['Cómo se hace un pedido', 'Promociones', 'Cambios en las condiciones'],
  },
];

const failures = [];
const fail = (message) => failures.push(message);

if (!existsSync(SERVER_ENTRY) || !existsSync(CSR_SHELL)) {
  console.error(
    `✗ Falta el artefacto construido (${SERVER_ENTRY} o ${CSR_SHELL}).\n` +
      '  Este test necesita el build: ejecuta `npm run build` antes de `npm run test:ssr`.',
  );
  process.exit(1);
}

const csrShell = readFileSync(CSR_SHELL, 'utf8');

const server = spawn(process.execPath, [SERVER_ENTRY], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: ['ignore', 'pipe', 'pipe'],
});

let serverOutput = '';
server.stdout.on('data', (chunk) => (serverOutput += chunk));
server.stderr.on('data', (chunk) => (serverOutput += chunk));

const stopServer = () => {
  if (!server.killed) {
    server.kill('SIGKILL');
  }
};
process.on('exit', stopServer);

/** Espera a que el puerto responda, en lugar de dormir una cantidad fija de tiempo. */
async function waitForServer() {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`el servidor terminó con código ${server.exitCode}.\n${serverOutput}`);
    }
    try {
      await fetch(`http://localhost:${PORT}/`);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error(`el servidor no respondió en ${STARTUP_TIMEOUT_MS} ms.\n${serverOutput}`);
}

try {
  await waitForServer();

  for (const { path, markers, absent = [] } of ROUTES) {
    const response = await fetch(`http://localhost:${PORT}${path}`);
    const body = await response.text();

    if (response.status !== 200) {
      fail(`${path}: se esperaba 200 y se recibió ${response.status}.`);
    }

    if (body.trim() === csrShell.trim()) {
      fail(
        `${path}: el cuerpo es idéntico al cascarón de cliente (${body.length} bytes). ` +
          'El servidor degradó a renderizado en cliente.',
      );
    }

    for (const marker of markers) {
      if (!body.includes(marker)) {
        fail(`${path}: el cuerpo (${body.length} bytes) no contiene «${marker}».`);
      }
    }

    for (const text of absent) {
      if (body.includes(text)) {
        fail(`${path}: el cuerpo (${body.length} bytes) no debe contener «${text}».`);
      }
    }

    if (failures.length === 0) {
      console.log(`✓ ${path} — ${body.length} bytes renderizados en servidor`);
    }
  }

  if (serverOutput.includes('Falling back to client side rendering')) {
    fail('el servidor registró «Falling back to client side rendering» en su salida.');
  }
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
} finally {
  stopServer();
}

if (failures.length > 0) {
  console.error('\n✗ El servidor no está renderizando en servidor:');
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  console.error(
    '\n  Revisa `allowedHosts` en src/server.ts: @angular/ssr valida la cabecera `host` y,\n' +
      '  con la lista vacía, responde 200 con el documento de arranque en cliente.',
  );
  if (serverOutput.trim()) {
    console.error(`\n  Salida del servidor:\n${serverOutput.trim()}`);
  }
  process.exit(1);
}

console.log('\n✓ Render en servidor confirmado en todas las rutas comprobadas.');
process.exit(0);
