import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/**
 * Banda de cita: **seccion 2 del frame WEB** `09d998926bb6412db558fd5451572a06` (tabla
 * «2. Banda de cita» de `openspec/changes/home-redesign/design.md`). Va justo detras del hero.
 *
 * Ancho completo, 32px de padding vertical y 24px de margen, fondo tenue, filete arriba y
 * abajo, contenido centrado con un punto decorativo que se oculta en movil.
 *
 * **Sin atribucion a una persona real (decision D-10).** El frame firma la frase como de
 * **Virginia Woolf** y no hay nada que lo respalde: el texto de esta pantalla lo genero una
 * IA. Una cita inventada en boca de una autora real no es relleno como el resto —es una
 * falsedad comprobable publicada bajo el nombre de alguien que no puede desmentirla—, asi que
 * la banda lleva una frase **de la propia tienda**, sin comillas y sin firma. Un test lo
 * defiende: prohibe «Woolf» y cualquier atribucion con guion largo seguida de un nombre.
 *
 * Por eso tampoco es un `<blockquote>` con `<cite>`: no se cita a nadie, es voz de la tienda.
 */
@Component({
  selector: 'app-quote-band',
  imports: [TranslocoPipe],
  templateUrl: './quote-band.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuoteBand {}
