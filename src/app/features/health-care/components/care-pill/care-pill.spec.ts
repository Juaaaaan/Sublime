import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { waitForProjectStyles } from '../../testing/measure';
import { CarePill } from './care-pill';

@Component({
  imports: [CarePill],
  template: `
    <app-care-pill variant="hero">Hero</app-care-pill>
    <app-care-pill variant="line" class="mb-3">Line</app-care-pill>
    <app-care-pill variant="shipping">Shipping</app-care-pill>
  `,
})
class Host {}

describe('CarePill', () => {
  let fixture: ComponentFixture<Host>;

  const pill = (index: number) =>
    (fixture.nativeElement as HTMLElement).querySelectorAll('app-care-pill')[index] as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => (fixture.nativeElement as HTMLElement).remove());

  it('should project the text and keep the class the page gives it', () => {
    expect(pill(0).textContent?.trim()).toBe('Hero');
    expect(pill(1).classList.contains('mb-3')).toBeTrue();
  });

  it('should measure the header label: 14/6px padding, 12px radius, 12px/700, 1.2px tracking', () => {
    const s = getComputedStyle(pill(0));

    expect(s.paddingLeft).toBe('14px');
    expect(s.paddingRight).toBe('14px');
    expect(s.paddingTop).toBe('6px');
    expect(s.paddingBottom).toBe('6px');
    expect(s.borderTopLeftRadius).toBe('12px');
    expect(s.borderTopWidth).toBe('1px');
    expect(s.fontSize).toBe('12px');
    expect(s.fontWeight).toBe('700');
    expect(s.letterSpacing).toBe('1.2px');
    expect(s.textTransform).toBe('uppercase');
  });

  it('should measure the line badge: 12/4px padding, 0.6px tracking, no border', () => {
    const s = getComputedStyle(pill(1));

    expect(s.paddingLeft).toBe('12px');
    expect(s.paddingTop).toBe('4px');
    expect(s.borderTopLeftRadius).toBe('12px');
    expect(s.borderTopWidth).toBe('0px');
    expect(s.fontSize).toBe('12px');
    expect(s.fontWeight).toBe('700');
    expect(s.letterSpacing).toBe('0.6px');
    expect(s.marginBottom).toBe('12px');
  });

  it('should measure the dark label: 12/4px padding and 1.2px tracking', () => {
    const s = getComputedStyle(pill(2));

    expect(s.paddingLeft).toBe('12px');
    expect(s.paddingTop).toBe('4px');
    expect(s.borderTopLeftRadius).toBe('12px');
    expect(s.fontWeight).toBe('700');
    expect(s.letterSpacing).toBe('1.2px');
  });

  it('should be as wide as its text so it can be centred or left-aligned', () => {
    const parentWidth = (pill(0).parentElement as HTMLElement).getBoundingClientRect().width;

    for (const index of [0, 1, 2]) {
      expect(pill(index).getBoundingClientRect().width).toBeLessThan(parentWidth / 2);
    }
  });
});
