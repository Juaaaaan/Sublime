import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Tarea 3.3 del change `angular-22-migration`: guardia de coherencia de la cadena de
 * herramientas. Es un spec de Playwright (Node, sin navegador) como `sitemap.spec.ts`: lee
 * `package.json`, `node_modules/` y `src/`, y no usa la fixture `page`, asi que no abre Chrome.
 * Playwright arranca igualmente el `webServer` de la config (el SSR construido), por eso
 * necesita `npm run build` antes, igual que el resto de e2e.
 */

interface Manifest {
  engines?: { node?: string };
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  version?: string;
}

const readJson = (file: string): Manifest => JSON.parse(readFileSync(file, 'utf8')) as Manifest;

const pkg = readJson('package.json');
const declared: Record<string, string> = { ...pkg.dependencies, ...pkg.devDependencies };

/** Major de una version o rango (`22.3.2`, `^22.3.0`, `~22.0.0`). */
const major = (range: string): number => Number(/(\d+)\./.exec(range)?.[1]);

/** `[a, b, c]` de `6.0.3`; descarta sufijos como `-rc.1`. */
const parts = (version: string): number[] =>
  version
    .split('-')[0]
    .split('.')
    .map((n) => Number(n));

function compare(a: number[], b: number[]): number {
  for (let i = 0; i < 3; i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff;
  }

  return 0;
}

/** Satisface un rango de comparadores unidos por espacios (`>=6.0 <6.1`); sin `||` ni `^`. */
function satisfies(version: string, range: string): boolean {
  return range
    .trim()
    .split(/\s+/)
    .every((comparator) => {
      const [, op, bound] = /^(>=|<=|>|<|=)?(.+)$/.exec(comparator) ?? [];
      const diff = compare(parts(version), parts(bound));
      switch (op) {
        case '>=':
          return diff >= 0;
        case '>':
          return diff > 0;
        case '<=':
          return diff <= 0;
        case '<':
          return diff < 0;
        default:
          return diff === 0;
      }
    });
}

/** Todos los `.ts` bajo un directorio. */
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);

    return entry.name.endsWith('.ts') ? [path] : [];
  });
}

test.describe('cadena de herramientas', () => {
  test('todos los paquetes @angular/* comparten major', () => {
    const angular = Object.entries(declared).filter(([name]) => name.startsWith('@angular/'));
    expect(angular.length).toBeGreaterThan(0);

    const majors = new Set(angular.map(([, range]) => major(range)));
    expect(
      [...majors],
      `mezcla de majors: ${angular.map(([n, r]) => `${n}@${r}`).join(', ')}`,
    ).toHaveLength(1);
  });

  test('engines.node esta declarado y es el que admite @angular/core', () => {
    expect(pkg.engines?.node, 'falta engines.node en package.json').toBeTruthy();
    expect(pkg.engines?.node).toBe(
      readJson('node_modules/@angular/core/package.json').engines?.node,
    );
  });

  test('typescript instalado satisface la peer de @angular/compiler-cli', () => {
    const peer = readJson('node_modules/@angular/compiler-cli/package.json').peerDependencies?.[
      'typescript'
    ];
    const installed = readJson('node_modules/typescript/package.json').version;

    expect(peer, 'compiler-cli ya no declara peer typescript').toBeTruthy();
    expect(satisfies(installed ?? '', peer ?? ''), `typescript ${installed} fuera de ${peer}`).toBe(
      true,
    );
  });

  test('@angular/animations y @angular/cdk no estan declarados ni se importan', () => {
    const retired = ['@angular/animations', '@angular/cdk'];

    for (const name of retired) {
      expect(declared[name], `${name} esta en package.json`).toBeUndefined();
    }

    const offenders = sources('src').filter((file) => {
      const text = readFileSync(file, 'utf8');

      return retired.some((name) => text.includes(`'${name}`) || text.includes(`"${name}`));
    });
    expect(offenders, 'ficheros de src/ que importan paquetes retirados').toEqual([]);
  });
});
