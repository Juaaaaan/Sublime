import { DOCUMENT } from '@angular/common';
import { Directive, ElementRef, inject } from '@angular/core';

/** Giro maximo en grados: amplio en horizontal, que es el que se lee como «girar». */
const MAX_TURN_DEG = 45;
const MAX_LEAN_DEG = 20;
/** Se encoge al girar: a tamano completo la caja recorta los cantos y el giro no se lee. */
const TURNING_SCALE = 0.82;

/** Giro de una foto segun donde esta el puntero, en tanto por uno de la caja (0,5 es el centro). */
export function tiltTransform(x: number, y: number): string {
  const clamp = (value: number): number => Math.min(1, Math.max(0, value));
  const turn = Math.round((clamp(x) - 0.5) * 2 * MAX_TURN_DEG);
  const lean = Math.round((0.5 - clamp(y)) * 2 * MAX_LEAN_DEG);
  return `perspective(700px) rotateX(${lean}deg) rotateY(${turn}deg) scale(${TURNING_SCALE})`;
}

/** `true` si ese puntero debe girar la foto: solo raton, y sin pedir menos movimiento. */
export function tilts(event: PointerEvent, document: Document): boolean {
  return (
    event.pointerType === 'mouse' &&
    !document.defaultView!.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Gira la `<img>` de dentro siguiendo al raton. Se mide la caja del host, que no gira, para que
 * el giro no cambie lo que se mide y la foto no tiemble.
 */
@Directive({
  selector: '[appTilt]',
  host: {
    '(pointermove)': 'onMove($event)',
    '(pointerleave)': 'turn("")',
  },
})
export class Tilt {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);

  protected onMove(event: PointerEvent): void {
    if (!tilts(event, this.document)) {
      return;
    }
    const box = this.host.getBoundingClientRect();
    this.turn(
      tiltTransform(
        (event.clientX - box.left) / box.width,
        (event.clientY - box.top) / box.height,
      ),
    );
  }

  protected turn(transform: string): void {
    const photo = this.host.querySelector('img');
    if (photo) {
      photo.style.transform = transform;
    }
  }
}
