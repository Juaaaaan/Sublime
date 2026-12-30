#!/usr/bin/env node
// Vercel sirve `404.html`, con estado 404, cuando ninguna ruta coincide. Angular prerenderiza la
// pagina en `404/index.html`, asi que se copia tras el build.
import { copyFileSync } from 'node:fs';

const browser = 'dist/Sublime/browser';
copyFileSync(`${browser}/404/index.html`, `${browser}/404.html`);
console.log('✓ 404.html escrito');
