import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { ContentCard } from '../../../../shared/components/ui/content-card/content-card';
import {
  MANIFESTO_BODY_CLASSES,
  MANIFESTO_EYEBROW_CLASSES,
  MANIFESTO_GRID_CLASSES,
  MANIFESTO_ICON_BOX_CLASSES,
  MANIFESTO_ICON_CLASSES,
  MANIFESTO_LEAD_CLASSES,
  MANIFESTO_PILLARS,
  MANIFESTO_PILLARS_CLASSES,
  MANIFESTO_RULE_CLASSES,
  MANIFESTO_SECTION_CLASSES,
  MANIFESTO_STATEMENT_CLASSES,
} from '../../consts/manifesto.const';

/**
 * Manifiesto «¿Qué es SUBLIME?»: seccion 2 del frame `3:2905` (tabla «2. Manifiesto» de
 * `openspec/changes/home-redesign/design.md`).
 *
 * Sustituye a `BrandStory`. Se **reescribe con otro nombre** en lugar de editarla en su
 * sitio porque no queda nada suyo: ni su composicion 50/50, ni sus dos contadores, ni su
 * foto, ni su texto en duro. Mantener el nombre `BrandStory` para una seccion titulada
 * «¿Qué es SUBLIME?» obligaria a abrir el fichero para saber que contiene.
 *
 * Las tres tarjetas de valores son la variante `pillar` de `app-content-card` (grupo 1 del
 * change): no se vuelve a derivar la tarjeta aqui. El icono es un SVG **en linea** —no se
 * introduce libreria de iconos para tres trazos, es non-goal del change—, decorativo y
 * `aria-hidden`: el significado esta en el titulo y el texto, que es lo que lee una AT.
 *
 * Cero cadenas de interfaz en el marcado: todo pasa por Transloco, y hay un test que lo
 * afirma recorriendo el HTML compilado.
 */
@Component({
  selector: 'app-manifesto',
  imports: [ContentCard, TranslocoPipe],
  templateUrl: './manifesto.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Manifesto {
  /**
   * Los pilares llegan de una constante y no de una entrada: son contenido fijo del frame,
   * igual que las cifras del hero, no una configuracion de quien monta la portada.
   */
  readonly pillars = MANIFESTO_PILLARS;

  readonly sectionClasses = MANIFESTO_SECTION_CLASSES;
  readonly gridClasses = MANIFESTO_GRID_CLASSES;
  readonly eyebrowClasses = MANIFESTO_EYEBROW_CLASSES;
  readonly ruleClasses = MANIFESTO_RULE_CLASSES;
  readonly statementClasses = MANIFESTO_STATEMENT_CLASSES;
  readonly leadClasses = MANIFESTO_LEAD_CLASSES;
  readonly bodyClasses = MANIFESTO_BODY_CLASSES;
  readonly pillarsClasses = MANIFESTO_PILLARS_CLASSES;
  readonly iconBoxClasses = MANIFESTO_ICON_BOX_CLASSES;
  readonly iconClasses = MANIFESTO_ICON_CLASSES;
}
