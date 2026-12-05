# Design

## Context

Ver `proposal.md`. `/stock` y `/joyeria` marcan el patrón: prerender con esqueleto, lectura en el navegador, estados `loading | ready | error`. Los subagentes no tienen acceso a Stitch: las medidas están abajo.

## Goals / Non-Goals

**Goals:** página guiada por el catálogo que funcione con la base tal como está hoy.
**Non-Goals:** SQL de esquema, rutas nuevas, componentes base nuevos.

## Decisions

1. **Consulta**: `ProductsService.getCollectionsWithProducts()`: `collections` activas con `products(PRODUCT_QUERY)` activos; orden `created_at` y `name` (colecciones; hoy comparten `created_at`), productos `created_at` desc y `name`. Lanza ante error; filtra colecciones sin piezas. Modelo `CollectionWithProducts`. Sin columnas nuevas: pedir una que no exista tumbaría la página (42703).
2. **Idioma**: `collections.items.<slug>.description` en es y en; respaldo la descripción de la base. Traducción fiel de la de la base, no del texto antiguo, con una excepción: `ethereal-petals` difiere a propósito (decisión del usuario, 2026-12-05) y lleva una frase neutra, sin afirmar flor por pieza, unicidad, selección a mano, material ni composición. Pendiente de que Ester lo confirme. El texto de la base no cambia y volvería a verse si se quitara la clave. Nombres sin traducir (la tarjeta ya pinta `collection.name`). Alternativa descartada: columnas `description_es`.
3. **Foto del capítulo**: primera pieza con `getPrimaryImage` no vacío, en `app-card-media` (4:5, respaldo), solo en el navegador.
4. **Piezas**: botón de despliegue (`aria-expanded`, `aria-controls` a un contenedor siempre presente), contraído al inicio, cada colección independiente. Rejilla como `/stock`; `app-product-card` con `addable`, añadiendo como `/joyeria` (por encargo, `addItem`) y la misma confirmación.
5. **URL firmada**: en `getPrimaryImage`, `/object/sign/` → `/object/public/` al quitar el token. Válido mientras el bucket sea público. El dato se corrige aparte con SQL propuesto (que además retira el token guardado).
6. **Limpieza**: se borran `intro-page-section`, `hero-collections`, `info-cards`, `consts`, `models` y las imágenes o iconos sin otro uso, y las claves `collections.hero.*` e `info_cards.*`. Componente nuevo `collection-chapter`. Revisar `seo.collections.*` contra el mismo criterio de afirmaciones.

### Medidas (Stitch, traducidas a tokens)

| Zona | Diseño | Implementación |
| --- | --- | --- |
| Contenedor | 1200 px, 32 px | `max-w-content mx-auto px-margin-safe`, `pb-xl pt-lg` |
| Cabecera | centrada, margen 80 | eyebrow (`title_section.series`, tracking eyebrow, `text-secondary`), `h1` `text-h2-mobile md:text-h1`, entradilla `text-body-lg italic max-w-2xl` ; `mb-xl` |
| Capítulos | separación 80 | `flex flex-col gap-xl` |
| Capítulo | rejilla 12, gap 48, centrada | `grid md:grid-cols-12 gap-lg items-center`; foto `md:col-span-7`, texto `md:col-span-5 lg:pl-lg` / `lg:pr-lg` (a 768 la columna no admite el sangrado); los pares invierten con `md:order-*` (en móvil la foto siempre primero) |
| Fondo de foto | placa -16 px, tinte claro, radio 8 | placa decorativa `rounded-lg bg-secondary-container/50`, con el desborde contenido en el margen lateral |
| Foto | alto 600, radio 2 | `app-card-media` 4:5 (en vez de alto fijo), con tope en `md` de `max-w-120` (480x600) centrado en su columna; el esqueleto igual |
| Número | etiqueta 12 px | `text-label-sm uppercase tracking-eyebrow text-secondary` («Capítulo I», romanos) |
| Título | 32 px | `text-h2-mobile md:text-h2 text-deep-moss` |
| Botón | 1.º sólido, 2.º contorno | `app-button` primario / secundario alternos, `size="narrow"`, mínimo 44 px; las etiquetas de ver y ocultar comparten celda (la oculta con `invisible`), así no cambia de alto |
| Despliegue | — | si las piezas apenas asoman (menos de media ventana), `scrollIntoView`: `nearest` sobre el panel si cabe con el botón; si no, `start` sobre el botón (`scroll-mt-28`). Suave salvo `prefers-reduced-motion`; el foco no se mueve; al cerrar no se desplaza |

Se omiten viñetas, chips, divisor y banda de materiales (todo texto sin confirmar), y la cabecera y pie del diseño.

## Risks / Trade-offs

- [Colección nueva sale en inglés] → hasta añadir su clave; columnas en un change posterior.
- [La clave traducida tapa ediciones de la descripción en la base] → anotarlo en el ROADMAP.
- [Colecciones quizá sean datos de siembra] → quedan para Ester; se ocultan poniendo `is_active=false`.
- [Políticas RLS de lectura no versionadas] → el cliente filtra además por `is_active`.

## Migration Plan

SQL opcional `supabase/migrations/20261204100000_fix_signed_image_url.sql`, lo aplica el usuario; la web no depende de él.
