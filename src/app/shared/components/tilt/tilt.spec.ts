import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Tilt, tiltTransform } from './tilt';

@Component({
  imports: [Tilt],
  template: `<div appTilt style="width: 200px; height: 200px"><img alt="" /></div>
    <div appTilt class="empty"></div>`,
})
class Host {}

describe('Tilt', () => {
  let root: HTMLElement;
  let reduced: boolean;

  beforeEach(async () => {
    reduced = false;
    spyOn(window, 'matchMedia').and.callFake(() => ({ matches: reduced }) as MediaQueryList);
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    root = fixture.nativeElement as HTMLElement;
    document.body.appendChild(root);
  });

  afterEach(() => root.remove());

  const box = () => root.querySelector('div')!;
  const photo = () => root.querySelector('img')!;

  function move(pointerType: string, x: number, target: Element = box()): void {
    const rect = target.getBoundingClientRect();
    target.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerType,
        clientX: rect.left + rect.width * x,
        clientY: rect.top + rect.height / 2,
      }),
    );
  }

  it('turns the photo towards the mouse and straightens it on leave', () => {
    move('mouse', 1);
    expect(photo().style.transform).toContain('rotateY(45deg)');
    move('mouse', 0);
    expect(photo().style.transform).toContain('rotateY(-45deg)');

    box().dispatchEvent(new PointerEvent('pointerleave'));
    expect(photo().style.transform).toBe('');
  });

  it('stays still for touch and with reduced motion', () => {
    move('touch', 1);
    reduced = true;
    move('mouse', 1);

    expect(photo().style.transform).toBe('');
  });

  it('does nothing without a photo', () => {
    expect(() => move('mouse', 1, root.querySelector('.empty')!)).not.toThrow();
  });

  it('never turns past its limits', () => {
    expect(tiltTransform(5, -5)).toBe('perspective(700px) rotateX(20deg) rotateY(45deg) scale(0.82)');
  });
});
