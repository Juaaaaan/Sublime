import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink } from '@angular/router';

import {
  BUTTON_SIZE_CLASSES,
  BUTTON_VARIANT_CLASSES,
  ButtonSize,
  ButtonVariant,
} from '../../../consts/components/button/button.const';
import { ButtonComponent } from './button';
import { ButtonLinkDirective } from './button-link';

const VARIANTS = Object.keys(BUTTON_VARIANT_CLASSES) as ButtonVariant[];
const SIZES = Object.keys(BUTTON_SIZE_CLASSES) as ButtonSize[];

@Component({ template: '' })
class StubPage {}

@Component({
  imports: [ButtonComponent, ButtonLinkDirective, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-button [variant]="variant()" [size]="size()" [fullWidth]="fullWidth()">Enviar</app-button>
    <a
      appButton
      id="subject"
      href="https://example.com/"
      target="_blank"
      rel="noopener noreferrer"
      [variant]="variant()"
      [size]="size()"
      [fullWidth]="fullWidth()"
      >Enviar</a
    >
    <a appButton id="defaults" href="/">Enviar</a>
    <a appButton id="routed" routerLink="/destino" class="mt-auto" [class.min-h-11]="tall()">Ir</a>
    <a appButton id="bare" routerLink="/destino">Ir</a>
  `,
})
class LinkHost {
  readonly variant = signal<ButtonVariant>('primary');
  readonly size = signal<ButtonSize>('md');
  readonly fullWidth = signal(false);
  readonly tall = signal(true);
}

describe('ButtonLinkDirective', () => {
  let fixture: ComponentFixture<LinkHost>;

  const el = () => fixture.nativeElement as HTMLElement;
  const anchor = (id: string) => el().querySelector(`#${id}`) as HTMLAnchorElement;
  const tokens = (node: Element) => Array.from(node.classList).sort();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LinkHost],
      providers: [provideRouter([{ path: 'destino', component: StubPage }])],
    }).compileComponents();
    fixture = TestBed.createComponent(LinkHost);
    document.body.appendChild(el());
    await fixture.whenStable();
  });

  afterEach(() => el().remove());

  it('should apply exactly the classes of app-button for every variant, size and width', async () => {
    for (const variant of VARIANTS) {
      for (const size of SIZES) {
        for (const fullWidth of [false, true]) {
          fixture.componentInstance.variant.set(variant);
          fixture.componentInstance.size.set(size);
          fixture.componentInstance.fullWidth.set(fullWidth);
          await fixture.whenStable();

          const button = el().querySelector('button')!;
          expect(tokens(anchor('subject')))
            .withContext(`${variant} ${size} ${fullWidth}`)
            .toEqual(tokens(button));
        }
      }
    }
  });

  it('should default to the primary md button without full width', () => {
    const classes = anchor('defaults').classList;
    expect(classes).toContain('bg-deep-moss');
    expect(classes).toContain('px-cta-x');
    expect(classes).toContain('rounded-field');
    expect(classes).not.toContain('w-full');
  });

  it('should keep one focus ring colour per variant and never remove the outline', () => {
    for (const variant of VARIANTS) {
      const rings = BUTTON_VARIANT_CLASSES[variant]
        .split(' ')
        .filter((c) => c.startsWith('focus-visible:outline-'));
      expect(rings).toEqual([
        variant === 'inverse'
          ? 'focus-visible:outline-ivory-surface'
          : 'focus-visible:outline-primary',
      ]);
    }
    expect(anchor('defaults').classList).toContain('focus-visible:outline-2');
    expect(anchor('defaults').classList).not.toContain('outline-none');
  });

  it('should carry no hex colour nor arbitrary value', () => {
    const all = [...Object.values(BUTTON_VARIANT_CLASSES), ...Object.values(BUTTON_SIZE_CLASSES)];
    expect(all.join(' ')).not.toMatch(/\[|#/);
  });

  it('should leave href, target and rel untouched', () => {
    const link = anchor('subject');
    expect(link.getAttribute('href')).toBe('https://example.com/');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(anchor('bare').hasAttribute('target')).toBeFalse();
    expect(anchor('bare').hasAttribute('rel')).toBeFalse();
  });

  it('should work with routerLink: real href and navigation on click', async () => {
    const link = anchor('routed');
    expect(link.getAttribute('href')).toBe('/destino');

    link.click();
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/destino');
  });

  it('should keep the classes the host element declares for itself', async () => {
    const classes = anchor('routed').classList;
    expect(classes).toContain('mt-auto');
    expect(classes).toContain('min-h-11');
    expect(classes).toContain('bg-deep-moss');

    fixture.componentInstance.tall.set(false);
    await fixture.whenStable();
    expect(classes).not.toContain('min-h-11');
    expect(classes).toContain('mt-auto');
    expect(classes).toContain('bg-deep-moss');
  });

  it('should be reachable with the keyboard', () => {
    anchor('bare').focus();
    expect(document.activeElement).toBe(anchor('bare'));
  });
});
