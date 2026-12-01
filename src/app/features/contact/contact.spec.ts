import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { Contact } from './contact';
import { environment } from '../../../environments/environment';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';

/**
 * Monta un marcado en un **iframe de 1280px** y devuelve su documento. Karma corre a 756px,
 * asi que ni `md:` ni `lg:` llegan a aplicarse en su ventana: medir la rejilla ahi seria medir
 * la pila de movil. Patron de `craft-relaxation.spec.ts`: el CSS se copia ya resuelto y una
 * sonda aborta si no llego, para que los `expect` no midan un documento desnudo.
 */
async function renderAtDesktop(html: string): Promise<{ doc: Document; dispose: () => void }> {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'width:1280px;height:1200px;border:0;position:absolute;left:-9999px';
  document.body.appendChild(frame);

  const doc = frame.contentDocument!;
  doc.open();
  doc.write('<!doctype html><html><head></head><body></body></html>');
  doc.close();

  const css = Array.from(document.styleSheets)
    .flatMap((sheet) => {
      try {
        return Array.from(sheet.cssRules).map((rule) => rule.cssText);
      } catch {
        return [];
      }
    })
    .join('\n');
  const style = doc.createElement('style');
  style.textContent = css;
  doc.head.appendChild(style);

  doc.body.innerHTML = html;

  const probe = doc.body.firstElementChild as HTMLElement;
  if (doc.defaultView!.getComputedStyle(probe).maxWidth !== '1200px') {
    frame.remove();
    throw new Error('el iframe de escritorio se monto sin la hoja de estilos del proyecto');
  }

  return { doc, dispose: () => frame.remove() };
}

/** Espera a que la hoja de estilos de la aplicacion este aplicada antes de medir. */
async function waitForProjectStyles(): Promise<void> {
  const probe = document.createElement('div');
  probe.className = 'max-w-content px-margin-safe text-body-lg';
  document.body.appendChild(probe);

  const applied = () => {
    const s = getComputedStyle(probe);
    return s.maxWidth === '1200px' && s.paddingLeft === '32px' && s.fontSize === '18px';
  };

  try {
    for (let i = 0; i < 200 && !applied(); i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    if (!applied()) throw new Error('la hoja de estilos del proyecto no llego a aplicarse');
  } finally {
    probe.remove();
  }
}

describe('Contact', () => {
  let fixture: ComponentFixture<Contact>;
  let el: HTMLElement;

  const whatsappLink = () =>
    el.querySelector<HTMLAnchorElement>('a[href^="https://wa.me/"]') as HTMLAnchorElement;
  const mailLink = () =>
    el.querySelector<HTMLAnchorElement>('a[href^="mailto:"]') as HTMLAnchorElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
    }).compileComponents();

    fixture = TestBed.createComponent(Contact);
    el = fixture.nativeElement;
    document.body.appendChild(el);
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el.remove());

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('structure', () => {
    it('should have a single top-level heading that names the page', () => {
      const headings = el.querySelectorAll('h1');

      expect(headings.length).toBe(1);
      expect(headings[0].textContent?.trim()).toBe('Hablemos');
    });

    it('should carry no arbitrary max-width, remote photo or invented location', () => {
      const markup = el.innerHTML;

      expect(markup).not.toContain('max-w-[');
      expect(markup).not.toContain('picsum');
      expect(markup).not.toContain('Madrid');
    });

    it('should not render a form that cannot send messages', () => {
      expect(el.querySelector('form')).toBeNull();
      expect(el.querySelector('button, input, textarea, select')).toBeNull();
    });

    it('should keep the notice that nothing is formalised without talking', () => {
      expect(el.querySelector('app-callout')?.textContent).toContain('no queda formalizado');
    });

    it('should lay out a 12-track grid with a 48px gap, split 7/5, at 1280px', async () => {
      const { doc, dispose } = await renderAtDesktop(el.innerHTML);

      try {
        const view = doc.defaultView!;
        const container = doc.body.firstElementChild as HTMLElement;
        const grid = container.querySelector('.grid') as HTMLElement;
        const [form, side] = Array.from(grid.children) as HTMLElement[];

        expect(view.getComputedStyle(grid).gridTemplateColumns.split(' ').length).toBe(12);
        expect(view.getComputedStyle(grid).columnGap).toBe('48px');
        expect(view.getComputedStyle(grid).alignItems).toMatch(/start/);

        const formBox = form.getBoundingClientRect();
        const sideBox = side.getBoundingClientRect();
        // Pista = (1136 - 11*48) / 12; 7 pistas con 6 huecos y 5 pistas con 4 huecos.
        expect(formBox.width).toBeCloseTo(642.67, 0);
        expect(sideBox.width).toBeCloseTo(445.33, 0);
        expect(sideBox.left - formBox.right).toBeCloseTo(48, 0);

        const style = view.getComputedStyle(container);
        expect(style.maxWidth).toBe('1200px');
        expect(style.paddingLeft).toBe('32px');
        expect(style.paddingTop).toBe('48px');
        expect(style.paddingBottom).toBe('80px');
      } finally {
        dispose();
      }
    });

    it('should stack the columns below the lg breakpoint', () => {
      const grid = el.querySelector('.grid') as HTMLElement;
      const [form, side] = Array.from(grid.children) as HTMLElement[];

      expect(window.innerWidth).toBeLessThan(1024);
      expect(side.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        form.getBoundingClientRect().bottom,
      );
    });
  });

  describe('side column', () => {
    it('should link to WhatsApp with the configured number and show it', () => {
      expect(whatsappLink().getAttribute('href')).toBe(
        `https://wa.me/${environment.contact.whatsappNumber}`,
      );
      expect(whatsappLink().textContent).toContain(environment.contact.whatsappDisplay);
    });

    it('should link to the configured email and show the address', () => {
      expect(mailLink().getAttribute('href')).toBe(`mailto:${environment.contact.email}`);
      expect(mailLink().textContent).toContain(environment.contact.email);
    });

    it('should use no contact detail that only the design carried', () => {
      const markup = el.innerHTML;

      expect(markup).not.toContain('hello@sublimecraftart.com');
      expect(markup).not.toContain('wa.me/#');
      expect(markup).not.toContain('wa.me/"');
    });

    it('should open WhatsApp safely and warn that it opens a new tab', () => {
      expect(whatsappLink().getAttribute('target')).toBe('_blank');
      expect(whatsappLink().getAttribute('rel')).toBe('noopener noreferrer');
      expect(whatsappLink().querySelector('.sr-only')?.textContent).toContain(
        'se abre en una pestaña nueva',
      );
      expect(mailLink().getAttribute('target')).toBeNull();
    });

    it('should keep the visible text inside each link accessible name (SC 2.5.3)', () => {
      for (const link of [whatsappLink(), mailLink()]) {
        expect(link.hasAttribute('aria-label')).toBeFalse();
        const visible = Array.from(link.querySelectorAll('span:not(.sr-only):not([aria-hidden])'))
          .filter((s) => s.children.length === 0)
          .map((s) => s.textContent?.trim() ?? '');

        expect(visible.length).toBeGreaterThan(0);
        for (const text of visible) {
          expect(link.textContent).toContain(text);
        }
      }
    });

    it('should hide the decorative icons and arrows from assistive technology', () => {
      const svgs = Array.from(el.querySelectorAll('aside svg'));

      expect(svgs.length).toBe(2);
      for (const svg of svgs) {
        expect(svg.getAttribute('aria-hidden')).toBe('true');
      }
    });

    it('should show the workshop photograph in 4/3 through NgOptimizedImage', () => {
      const images = Array.from(el.querySelectorAll('img'));

      expect(images.length).toBe(1);
      expect(images[0].getAttribute('src')).toContain('images/home/rc-relax.png');
      expect(images[0].getAttribute('loading')).toBe('lazy');
      expect(images[0].getAttribute('alt')).toBe(
        'Lavanda seca, alicates y un pincel junto a dos piezas de resina con pan de oro, sobre una mesa verde azulada',
      );

      const box = images[0].getBoundingClientRect();
      expect(box.width / box.height).toBeCloseTo(4 / 3, 2);
      expect(getComputedStyle(images[0]).borderRadius).toBe('2px');
    });
  });

  describe('language', () => {
    it('should follow the active language, with no Spanish left over in English', async () => {
      const visible = () => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const texts: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent?.trim() ?? '';
          if (text.length > 0) texts.push(text);
        }
        return texts;
      };
      const spanish = new Set(visible());
      // Los datos de contacto y la flecha no cambian de idioma.
      const language = new Set([environment.contact.whatsappDisplay, environment.contact.email, '→']);

      const transloco = TestBed.inject(TranslocoService);
      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(el.querySelector('h1')?.textContent?.trim()).toBe("Let's connect");
      expect(el.querySelector('img')?.getAttribute('alt')).toContain('Dried lavender');
      for (const text of visible()) {
        if (language.has(text)) continue;
        expect(spanish.has(text)).withContext(text).toBeFalse();
      }

      transloco.setActiveLang('es');
      await fixture.whenStable();
      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Hablemos');
    });
  });
});
