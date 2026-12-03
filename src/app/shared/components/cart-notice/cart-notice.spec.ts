import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CartNotice } from './cart-notice';

describe('CartNotice', () => {
  let fixture: ComponentFixture<CartNotice>;
  let opener: HTMLButtonElement;
  let closed: number;
  const el = () => fixture.nativeElement as HTMLElement;
  const q = <T extends HTMLElement = HTMLElement>(selector: string) =>
    el().querySelector<T>(selector)!;
  const status = () => q('[role="status"]');
  const close = () => q<HTMLButtonElement>('[data-testid="dismiss"]');
  const frames = () =>
    new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  async function say(message: string): Promise<void> {
    fixture.componentRef.setInput('message', message);
    fixture.detectChanges();
    await fixture.whenStable();
    await frames();
  }

  const escape = (target: Element = document.body) => {
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [CartNotice],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
    fixture = TestBed.createComponent(CartNotice);
    fixture.componentRef.setInput('linkLabel', 'Ver');
    fixture.componentRef.setInput('closeLabel', 'Cerrar');
    closed = 0;
    fixture.componentInstance.closed.subscribe(() => closed++);
    opener = document.createElement('button');
    document.body.append(opener, el());
    await say('');
    opener.focus();
  });

  afterEach(() => {
    fixture.destroy();
    opener.remove();
    el().remove();
  });

  it('should keep an empty live region and no controls while there is nothing to say', () => {
    expect(status().textContent).toBe('');
    expect(el().querySelector('a, button')).toBeNull();
    expect(document.body.style.paddingBottom).toBe('');
  });

  it('should say it in the same region, with the way to the cart, without taking the focus', async () => {
    const region = status();

    await say('Añadida');

    expect(status()).toBe(region);
    expect(region.textContent).toBe('Añadida');
    expect(q('a').getAttribute('href')).toBe('/carrito');
    expect(q('a').textContent!.trim()).toBe('Ver');
    expect(close().getAttribute('aria-label')).toBe('Cerrar');
    expect(document.activeElement).toBe(opener);
  });

  it('should reserve room under the page while it is open, and give it back', async () => {
    await say('Añadida');
    expect(parseFloat(document.body.style.paddingBottom)).toBeGreaterThan(32);
    expect(document.documentElement.style.scrollPaddingBottom).toBe(
      document.body.style.paddingBottom,
    );

    await say('');
    expect(document.body.style.paddingBottom).toBe('');

    await say('Otra');
    fixture.destroy();
    expect(document.body.style.paddingBottom).toBe('');
    expect(document.documentElement.style.scrollPaddingBottom).toBe('');
  });

  it('should return the focus to where it came from when closed from inside', async () => {
    await say('Añadida');
    close().focus();

    close().click();

    expect(closed).toBe(1);
    expect(document.activeElement).toBe(opener);
  });

  it('should close with Escape, leaving the focus where it is if it was elsewhere', async () => {
    await say('Añadida');
    const other = document.createElement('input');
    document.body.append(other);
    other.focus();

    expect(escape(other).defaultPrevented).toBeTrue();

    expect(closed).toBe(1);
    expect(document.activeElement).toBe(other);
    other.remove();
  });

  it('should ignore Escape when closed or when someone else handled it', async () => {
    escape();
    await say('Añadida');
    const handled = (event: Event) => event.preventDefault();
    opener.addEventListener('keydown', handled);

    escape(opener);

    expect(closed).toBe(0);
  });

  it('should not move the focus to an opener that is gone', async () => {
    await say('Añadida');
    await say('Otra');
    opener.remove();
    close().focus();

    close().click();

    expect(closed).toBe(1);
  });
});
