import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardMedia } from './card-media';

@Component({
  imports: [CardMedia],
  template: `
    <app-card-media
      [src]="src()"
      alt="Pieza"
      fallback="Sin foto"
      [priority]="priority()"
      [width]="width()"
      [height]="height()"
      [aspect]="aspect()"
      sizes="50vw"
    >
      <span class="badge-slot">Nuevo</span>
    </app-card-media>
  `,
})
class Host {
  src = signal<string | null>('https://example.com/a.jpg');
  priority = signal(false);
  width = signal<number | undefined>(undefined);
  height = signal<number | undefined>(undefined);
  aspect = signal<'4/5' | 'square'>('4/5');
}

describe('CardMedia', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  const img = () => el.querySelector('img');
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement.querySelector('app-card-media');
    await settle();
  });

  it('renders the photo with its alt and sizes', () => {
    expect(img()?.getAttribute('alt')).toBe('Pieza');
    expect(img()?.getAttribute('sizes')).toContain('50vw');
    expect(img()?.getAttribute('src')).toContain('example.com/a.jpg');
    expect(el.textContent).not.toContain('Sin foto');
  });

  it('is the box: relative, clipped and 4/5 by default, square on request', async () => {
    expect(el.className).toContain('relative');
    expect(el.className).toContain('overflow-hidden');
    expect(el.className).toContain('aspect-4/5');
    host.aspect.set('square');
    await settle();
    expect(el.className).toContain('aspect-square');
    expect(el.className).not.toContain('aspect-4/5');
  });

  it('shows the fallback when there is no src', async () => {
    host.src.set(null);
    await settle();
    expect(img()).toBeNull();
    expect(el.textContent).toContain('Sin foto');
  });

  it('shows the fallback when the photo fails and retries when src changes', async () => {
    img()!.dispatchEvent(new Event('error'));
    await settle();
    expect(img()).toBeNull();
    expect(el.textContent).toContain('Sin foto');

    host.src.set('https://example.com/b.jpg');
    await settle();
    expect(img()?.getAttribute('src')).toContain('example.com/b.jpg');
  });

  it('projects the badge into the box', () => {
    expect(el.querySelector('.badge-slot')?.textContent).toBe('Nuevo');
  });

  it('uses fixed dimensions instead of fill when both are given', async () => {
    host.width.set(400);
    host.height.set(500);
    await settle();
    expect(img()?.getAttribute('width')).toBe('400');
    expect(img()?.getAttribute('height')).toBe('500');
    expect(img()?.hasAttribute('fill')).toBeFalse();
  });

  it('keeps priority without NG02953 when it changes after creation', async () => {
    const errors: unknown[] = [];
    const spy = spyOn(console, 'error').and.callFake((...args) => void errors.push(args));
    host.priority.set(true);
    await settle();
    expect(img()?.getAttribute('fetchpriority')).toBe('high');
    host.width.set(400);
    host.height.set(500);
    await settle();
    expect(img()?.getAttribute('fetchpriority')).toBe('high');
    host.priority.set(false);
    await settle();
    expect(img()?.getAttribute('fetchpriority')).not.toBe('high');
    expect(errors).toEqual([]);
    spy.calls.reset();
  });
});
