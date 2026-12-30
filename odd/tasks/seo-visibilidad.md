# Visibilidad en buscadores

## Objetivo
Que Google pueda indexar y entender la web, y preparar la captación de pago.

## Problema
- Sin visitas desde Google en diciembre de 2026 (Vercel Analytics). Search Console sin verificar en el DNS.
- Cualquier dirección inventada responde 200 con la portada (*soft 404*).
- Sin datos estructurados; títulos genéricos; PNG de ~400 KB; imagen social cuadrada.

## Alcance
Incluido: las tareas de abajo. Fuera: publicar (`push`/PR), Search Console y DNS (usuario),
activar anuncios o medir conversiones (requiere cuenta, presupuesto y consentimiento de cookies),
productos en el HTML prerenderizado.

## Restricciones
Reglas de `CLAUDE.md`. No inventar ciudad, datos legales ni precios.

## Tareas
- [x] 1. 404 real: página propia con `noindex` y sin canónica; `404.html` en el build y Vercel
      sirviendo estático. Aceptación: `dist/Sublime/browser/404.html` existe; el estado 404 en
      producción se comprueba tras desplegar.
- [x] 2. Datos estructurados `Organization` y `WebSite`, nombre «Sublime Craft Art». Aceptación:
      presentes en el HTML prerenderizado y coherentes con `environment`.
- [x] 3. Títulos y descripciones es/en con lo que se busca. Aceptación: título ≤ 60 y
      descripción ≤ 160 caracteres.
- [x] 4. Imágenes: PNG a WebP e imagen social 1200×630 con `summary_large_image`.
- [x] 5. `docs/seo/plan-captacion.md`: Google Ads y visibilidad orgánica.

## Verificación
- Unitarios 1472/1472 (líneas 99,8 %), `lint`, `lint:tokens`, `build`, `test:ssr`: correctos.
- `test:e2e`: 475 pasan y 1 falló (`legal-facts`, contaba las direcciones del JSON-LD como
  peticiones); corregido el test y repetido junto a `structured-data` y `sitemap`: 10/10.
- `test:e2e:hydration`: 11/11.
- 404 sirviendo el build en estático local: estado 404, `noindex`, sin canónica.
- DNS: el registro `google-site-verification` ya está publicado (2026-12-30).
- **Pendiente:** el 404 y el despliegue estático (`vercel.json`) solo se confirman en Vercel.

## Siguiente paso
`push` y PR a `develop`; comprobar en la vista previa que `/no-existe` responde 404 y que
`/joyeria` responde 200.

## Corrección tras publicar (2026-12-30)
En producción `/no-existe` respondía 200 con la portada: Vercel añade el comodín de Angular por las
dependencias, aunque `framework` sea `null`. `vercel.json` pasa a `routes`. Comprobado con
`vercel build` 69.10.0 en local: la regla 404 queda delante del comodín. Falta verlo desplegado.
