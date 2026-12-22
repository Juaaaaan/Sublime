import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { ToteBagCard } from './components/tote-bag-card/tote-bag-card';
import { TOTE_BAGS } from './consts/tote-bags.const';

/**
 * Pagina `/tote-bags` (frame de Stitch `21872b191e3e4c0cad57ca86ecc11197`). Solo el `<main>`:
 * cabecera y pie los pone el layout. El contenido es marcador hasta cerrar D6.
 */
@Component({
  selector: 'app-tote-bags',
  imports: [TranslocoPipe, ToteBagCard],
  templateUrl: './tote-bags.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToteBags {
  readonly bags = TOTE_BAGS;
  /** La primera fila en `lg`; `priority` no cambia tras crear la imagen (NG02953). */
  readonly priorityCount = 3;
}
