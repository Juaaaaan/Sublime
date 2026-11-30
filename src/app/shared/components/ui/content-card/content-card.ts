import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  CONTENT_CARD_BASE_CLASSES,
  CONTENT_CARD_BODY_CLASSES,
  CONTENT_CARD_DESCRIPTION_CLASSES,
  CONTENT_CARD_LINK_CLASSES,
  CONTENT_CARD_TITLE_CLASSES,
  CONTENT_CARD_VARIANT_CLASSES,
  ContentCardVariant,
} from '../../../consts/components/content-card/content-card.const';

/**
 * Tarjeta de contenido: medio, titulo, texto y enlace opcional (decision D-2 del change
 * `home-redesign`).
 *
 * Vive en `shared/components/ui/` y no en `features/home/` porque las paginas de joyeria,
 * tote bags y colecciones (changes 5, 11 y 13) necesitan la misma tarjeta; hacerla local a
 * la portada garantizaba tres copias.
 *
 * No es una variante de `ProductCard`, que recibe un `Product` y habla con el servicio de
 * catalogo, ni de `Callout`, que es un aviso de una sola linea sin titulo.
 *
 * **El medio llega proyectado**, no por entrada de URL: el pilar del manifiesto lleva un SVG
 * en linea y la tarjeta del bento una foto con `NgOptimizedImage` y su distintivo encima.
 * Son dos cosas sin contrato comun, y meterlas aqui obligaria al primitivo a conocer
 * `NgOptimizedImage`, el alto de la imagen y la posicion del distintivo. Lo mismo vale para
 * las etiquetas, que son `app-chip` de quien usa la tarjeta y entran por el hueco por
 * defecto.
 *
 * No lleva texto propio: titulo, descripcion y etiqueta del enlace llegan por `input()` ya
 * traducidos, y el resto por proyeccion.
 */
@Component({
  selector: 'app-content-card',
  imports: [RouterLink],
  templateUrl: './content-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentCard {
  /** `pillar` para los pilares del manifiesto, `feature` para el bento de «Creaciones». */
  variant = input<ContentCardVariant>('pillar');

  /**
   * Titulo de la tarjeta, ya traducido. Se llama `heading` y no `title` porque `title` en un
   * elemento es el atributo del tooltip nativo, y confundirlos deja un tooltip duplicando el
   * titulo visible.
   */
  heading = input.required<string>();

  /** Texto de apoyo, ya traducido. Vacio no pinta parrafo, en lugar de dejar un hueco. */
  description = input<string>('');

  /**
   * Ruta de destino. `null` —el valor por defecto— significa **sin enlace**, y entonces la
   * tarjeta no tiene nada enfocable dentro: es la decision D-3, que prohibe enlazar a paginas
   * que todavia no existen.
   */
  link = input<string | null>(null);

  /** Etiqueta visible del enlace, ya traducida. Sin ella no se pinta el enlace. */
  linkLabel = input<string>('');

  /**
   * `computed()` y no un getter: bajo zoneless + `OnPush` un getter solo se reevalua si algo
   * mas dispara la deteccion en este componente, asi que un cambio de `variant` podia no
   * llegar al marcado (decision D-5 del change `ui-primitives-sublime`).
   */
  readonly classes = computed(
    () => `${CONTENT_CARD_BASE_CLASSES} ${CONTENT_CARD_VARIANT_CLASSES[this.variant()]}`,
  );

  readonly bodyClasses = computed(() => CONTENT_CARD_BODY_CLASSES[this.variant()]);

  readonly titleClasses = computed(() => CONTENT_CARD_TITLE_CLASSES[this.variant()]);

  readonly descriptionClasses = CONTENT_CARD_DESCRIPTION_CLASSES;

  readonly linkClasses = CONTENT_CARD_LINK_CLASSES;

  /**
   * El enlace se pinta solo con ruta **y** etiqueta: un `<a>` sin texto es un enlace sin
   * nombre accesible, que un lector de pantalla anuncia leyendo la URL.
   */
  readonly hasLink = computed(() => !!this.link() && this.linkLabel().trim().length > 0);
}
