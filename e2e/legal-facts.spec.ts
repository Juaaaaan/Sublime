import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  PRIVACY_INDEX_HOSTS,
  PRIVACY_STORAGE_KEYS,
} from '../src/app/features/privacy/consts/privacy.const';

/**
 * Change `legal-pages`, tarea 5.3: guardia de hechos de la politica de privacidad. Es un spec de
 * Playwright en Node, sin navegador, como `toolchain.spec.ts`: lee `src/` y `src/index.html` y
 * no usa la fixture `page`. Playwright arranca igualmente el `webServer` de la config, por eso
 * necesita `npm run build` antes.
 *
 * La politica afirma que la web no guarda datos en un servicio propio, que no usa cookies ni
 * `sessionStorage`, que solo escribe dos claves en `localStorage` y que `index.html` solo habla
 * con Google Fonts. Si el codigo cambia alguno de esos hechos, hay que revisar el texto.
 */

const FIX = 'Actualiza la política de privacidad (src/app/features/privacy) y este test';

/** Todos los `.ts` de `src/` salvo los specs. */
function sources(dir = 'src'): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [path] : [];
  });
}

/** Quita comentarios para que una frase como «sin document.cookie» no dispare la guardia. */
function stripComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
}

const files = sources().map((file) => ({
  file,
  code: stripComments(readFileSync(file, 'utf8')),
}));

/** `const NOMBRE = 'literal'` de todo `src/`, para resolver las claves importadas. */
const constants = new Map<string, string>();
for (const { code } of files) {
  for (const m of code.matchAll(/\bconst\s+([A-Za-z_]\w*)\s*(?::[^=]+)?=\s*(['"`])([^'"`]*)\2/g)) {
    constants.set(m[1], m[3]);
  }
}

/** Las claves de `localStorage` que usa el codigo, con el fichero que las usa. */
function storageKeys(): { key: string; file: string }[] {
  const used: { key: string; file: string }[] = [];
  for (const { file, code } of files) {
    for (const m of code.matchAll(
      /\blocalStorage\s*\.\s*(?:getItem|setItem|removeItem)\s*\(\s*([^,)]+?)\s*[,)]/g,
    )) {
      const arg = m[1];
      const literal = /^(['"`])(.*)\1$/.exec(arg);
      const key = literal ? literal[2] : constants.get(arg);
      used.push({ key: key ?? `(sin resolver: ${arg})`, file });
    }
  }
  return used;
}

function find(pattern: RegExp): string[] {
  return files.filter(({ code }) => pattern.test(code)).map(({ file }) => file);
}

test.describe('legal facts that the privacy policy states', () => {
  test('no code writes rows with .insert(', () => {
    expect(find(/\.insert\s*\(/), `.insert( en el codigo. ${FIX}`).toEqual([]);
  });

  test('no code uses cookies or sessionStorage', () => {
    // `.cookie` sobre cualquier objeto (document, inject(DOCUMENT), un alias) o `['cookie']`.
    expect(find(/\.\s*cookie\b|\[\s*['"`]cookie['"`]\s*\]/), `cookie. ${FIX}`).toEqual([]);
    expect(find(/\bsessionStorage\b/), `sessionStorage. ${FIX}`).toEqual([]);
  });

  test('localStorage is only used through getItem, setItem and removeItem', () => {
    const bad = files.flatMap(({ file, code }) =>
      [...code.matchAll(/\blocalStorage\b(?!\s*\.\s*(?:getItem|setItem|removeItem)\s*\()/g)].map(
        () => file,
      ),
    );
    expect(
      bad,
      `localStorage usado de otra forma (alias, corchetes, key, clear): la guardia no lo ve. ${FIX}`,
    ).toEqual([]);
    expect(find(/\bStorage\s*\.\s*prototype\b/), `Storage.prototype. ${FIX}`).toEqual([]);
  });

  test('no code sends data to a service (fetch, rpc, upsert, functions, HTTP writes)', () => {
    expect(find(/\bfetch\s*\(/), `fetch(. ${FIX}`).toEqual([]);
    expect(find(/\.\s*rpc\s*\(/), `.rpc(. ${FIX}`).toEqual([]);
    expect(find(/\.\s*upsert\s*\(/), `.upsert(. ${FIX}`).toEqual([]);
    expect(find(/\.\s*functions\s*\.\s*invoke\s*\(/), `.functions.invoke(. ${FIX}`).toEqual([]);
    // Un `.delete(` lo usan Map y Set: solo cuenta en ficheros que usan HttpClient.
    const writes = files
      .filter(({ code }) => /\bHttpClient\b/.test(code))
      .filter(({ code }) => /\.\s*(?:post|put|patch|delete)\s*[<(]/.test(code))
      .map(({ file }) => file);
    expect(writes, `escritura HTTP con HttpClient. ${FIX}`).toEqual([]);
  });

  test('the localStorage keys in use are exactly the ones the policy names', () => {
    const used = storageKeys();
    expect(
      used.length,
      'no se encontro ningun uso de localStorage: la guardia no mira',
    ).toBeGreaterThan(0);
    const keys = [...new Set(used.map((u) => u.key))].sort();
    expect(keys, `claves de localStorage en uso: ${JSON.stringify(used)}. ${FIX}`).toEqual(
      [...PRIVACY_STORAGE_KEYS].sort(),
    );
  });

  test('src/index.html only talks to the hosts the policy names under Google Fonts', () => {
    // El bloque `ld+json` son datos para buscadores: sus direcciones no generan peticiones.
    const html = readFileSync('src/index.html', 'utf8').replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/g,
      '',
    );
    const hosts = [
      ...new Set([...html.matchAll(/https:\/\/([^/"'\s>?#]+)/g)].map((m) => m[1])),
    ].sort();
    expect(hosts.length).toBeGreaterThan(0);
    expect(hosts, `hosts https en index.html. ${FIX}`).toEqual([...PRIVACY_INDEX_HOSTS].sort());
  });
});
