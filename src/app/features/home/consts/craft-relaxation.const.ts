/**
 * Contrato de contenido de «El oficio como calma» —«Craft as Relaxation» en el frame—,
 * **seccion 6 del frame WEB** `09d998926bb6412db558fd5451572a06` (tabla «6. Craft as
 * Relaxation» de `openspec/changes/home-redesign/design.md`).
 *
 * Sustituye al `Manifesto`, que se construyo contra la pantalla «Nueva Propuesta» y **no es
 * esta seccion**: alli habia tres tarjetas de valores con iconos; aqui hay una rejilla 6/6 con
 * antecabeza, h2 de 48px, cita, cuerpo, una lista de proceso numerada y una foto en 4/3. No
 * queda nada de aquello que reutilizar, igual que no quedaba nada de `BrandStory` cuando se
 * reescribio como `Manifesto`.
 *
 * Traducciones de la tabla «Lo que el diseno pide y nuestras reglas prohiben»:
 *
 * 1. La cita va en `text-sage-leaf` en el frame: **2,77:1 sobre marfil, incumple la SC
 *    1.4.3**. Aqui es `text-secondary` (#54634c, 6,1:1), que conserva el verde.
 * 2. Los radios del frame estan desplazados (`rounded-lg` son 4px alli): la foto lleva
 *    `rounded-lg` de **nuestra** escala, 8px, que es el valor que pide la tabla.
 */

/** Un paso del proceso: su numero visible y las dos claves de texto. */
export interface CraftStep {
  /**
   * El numero tal cual se pinta («01», «02»). No pasa por Transloco a proposito: es una cifra,
   * no una cadena de interfaz, y es la misma en los dos idiomas. Va `aria-hidden` en la
   * plantilla porque el orden ya lo da la lista ordenada.
   */
  readonly number: string;
  readonly titleKey: string;
  readonly descriptionKey: string;
}

/**
 * Los dos pasos del frame, 01 y 02.
 *
 * ⚠️ **Texto pendiente de revision de Ester** (decision D-6, tabla del roadmap). Lo que el
 * frame afirmaba y **aqui no se implementa**, por ser promesas de producto que nadie ha
 * verificado: que las flores se recojan «en los alrededores», que el prensado dure «3 semanas»
 * y que la resina «no amarillea». Los pasos describen el proceso sin plazos, sin lugar de
 * recoleccion y sin promesas de durabilidad; si Ester confirma alguna, se anade a la cadena.
 */
export const CRAFT_STEPS: readonly CraftStep[] = [
  {
    number: '01',
    titleKey: 'craft.steps.flower.title',
    descriptionKey: 'craft.steps.flower.description',
  },
  {
    number: '02',
    titleKey: 'craft.steps.resin.title',
    descriptionKey: 'craft.steps.resin.description',
  },
];

/**
 * Enlace al pie de la columna de texto.
 *
 * El frame lo manda a una pagina de proceso que **no existe** en la aplicacion, asi que
 * apunta a `/colecciones`, que si existe (decision D-3: no se enlaza a lo que no hay). Es un
 * ancla de verdad con `routerLink`, no un `<div>`: el fallo de `category-tabs` —enfocable,
 * sin rol de enlace y sin activarse con Intro— no se repite aqui.
 */
export const CRAFT_LINK_CLASSES =
  'mt-2 inline-flex w-fit items-center max-xl:min-h-11 text-label-md font-bold uppercase tracking-label-md text-deep-moss underline underline-offset-4 transition-colors duration-300 hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
