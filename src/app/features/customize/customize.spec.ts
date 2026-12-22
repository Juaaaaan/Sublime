import { DOCUMENT } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { Customize } from './customize';
import {
  CUSTOMIZE_CLEAR_COLOUR,
  CUSTOMIZE_COLOUR_FAMILIES,
  CUSTOMIZE_FINISHES,
  CUSTOMIZE_PIECES,
} from './consts/customize-options.const';
import { CUSTOMIZE_CATEGORY_KEYS, CUSTOMIZE_MAX_LENGTH } from './consts/customize-form.const';
import { environment } from '../../../environments/environment';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import en from '../../../../public/i18n/en.json';
import es from '../../../../public/i18n/es.json';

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

describe('Customize', () => {
  let fixture: ComponentFixture<Customize>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Customize, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Customize);
    el = fixture.nativeElement;
    document.body.appendChild(el);
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el.remove());

  const formEl = () => el.querySelector('form') as HTMLFormElement;
  const radios = () => Array.from(el.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
  const description = () => el.querySelector('#customize-description') as HTMLTextAreaElement;
  const submitButton = () => formEl().querySelector('button[type="submit"]') as HTMLButtonElement;
  const live = () => el.querySelector('[aria-live="polite"]') as HTMLElement;

  async function type(value: string): Promise<void> {
    description().value = value;
    description().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }
  async function submit(): Promise<void> {
    formEl().dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }
  const errorText = () =>
    el.querySelector('#customize-description-message[role="alert"]')?.textContent?.trim() ?? null;

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('structure', () => {
    it('should have a single top-level heading that names the page', () => {
      const headings = el.querySelectorAll('h1');

      expect(headings.length).toBe(1);
      expect(headings[0].textContent?.trim()).toBe('Personaliza tu pieza');
    });

    it('should carry no arbitrary values, remote photo or oversized radius', () => {
      const markup = el.innerHTML;

      expect(markup).not.toContain('max-w-[');
      expect(markup).not.toContain('shadow-[');
      expect(markup).not.toContain('bg-[#');
      expect(markup).not.toContain('rounded-xl');
    });

    it('should draw the photo from the repository, with its dimensions and a real alt', () => {
      const images = Array.from(el.querySelectorAll('img'));

      expect(images.length).toBe(1);
      const img = images[0];
      expect(img.getAttribute('src')).toContain('images/home/');
      expect(img.getAttribute('src')).not.toMatch(/^https?:/);
      // Modo `fill`: la caja 4:5 manda y la foto la rellena, asi que no hay width/height
      // intrinsecos que contradigan la proporcion renderizada (NG02952).
      expect(img.hasAttribute('width')).toBeFalse();
      expect(img.hasAttribute('height')).toBeFalse();
      expect(img.getAttribute('sizes')).toBeTruthy();
      expect(img.getAttribute('fetchpriority')).toBe('high');
      expect(img.getAttribute('alt')).toContain('margarita seca');
    });

    it('should show the craft card with two non-interactive chips', () => {
      const chips = el.querySelectorAll('app-chip');

      expect(el.querySelector('h2')?.textContent?.trim()).toBe('Proceso artesanal');
      expect(chips.length).toBe(2);
      expect(el.querySelectorAll('app-chip button').length).toBe(0);
    });

    it('should lay out a 12-track grid with a 24px gap, split 5/7, within 1200px at 1280px', async () => {
      const { doc, dispose } = await renderAtDesktop(el.innerHTML);

      try {
        const view = doc.defaultView!;
        const container = doc.body.firstElementChild as HTMLElement;
        const grid = container.querySelector('.grid') as HTMLElement;
        const [main, side] = Array.from(grid.children) as HTMLElement[];

        // En el DOM va primero el formulario; en escritorio el aside se coloca a su izquierda.
        expect(main.querySelector('form')).not.toBeNull();
        expect(side.tagName).toBe('ASIDE');

        expect(view.getComputedStyle(grid).gridTemplateColumns.split(' ').length).toBe(12);
        expect(view.getComputedStyle(grid).columnGap).toBe('24px');

        const sideBox = side.getBoundingClientRect();
        const mainBox = main.getBoundingClientRect();
        // (1136 - 11 * 24) / 12 = 72.67 por columna: 5 y 7 columnas con sus huecos.
        expect(sideBox.width).toBeCloseTo((5 * (1136 - 11 * 24)) / 12 + 4 * 24, 0);
        expect(mainBox.width).toBeCloseTo((7 * (1136 - 11 * 24)) / 12 + 6 * 24, 0);
        expect(mainBox.left - sideBox.right).toBeCloseTo(24, 0);
        expect(sideBox.left).toBeLessThan(mainBox.left);
        expect(sideBox.top).toBeCloseTo(mainBox.top, 0);
        expect(container.getBoundingClientRect().width).toBeLessThanOrEqual(1200);
      } finally {
        dispose();
      }
    });

    it('should put the form before the photo and the craft card on a narrow screen', () => {
      const form = el.querySelector('form') as HTMLElement;
      const aside = el.querySelector('aside') as HTMLElement;

      expect(window.innerWidth).toBeLessThan(1024);
      expect(form.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        aside.getBoundingClientRect().top + 1,
      );
      expect(form.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('should keep every focusable control out of the aside, so tab order matches at any width', () => {
      const aside = el.querySelector('aside') as HTMLElement;

      expect(aside.querySelectorAll('a, button, input, select, textarea, [tabindex]').length).toBe(
        0,
      );
    });

    it('should stack the columns below the lg breakpoint', () => {
      const grid = el.querySelector('.grid') as HTMLElement;

      expect(grid.className).toContain('grid-cols-1');
      expect(grid.className).toContain('lg:grid-cols-12');
    });
  });

  describe('category', () => {
    it('should mark exactly one category on load, the first one', () => {
      const marked = radios().filter((r) => r.checked);

      expect(radios().length).toBe(CUSTOMIZE_CATEGORY_KEYS.length);
      expect(marked.length).toBe(1);
      expect(marked[0].value).toBe('jewellery');
    });

    it('should expose the categories as a labelled radiogroup with decorative icons', () => {
      const group = el.querySelector('[role="radiogroup"]') as HTMLElement;
      const labelledBy = group.getAttribute('aria-labelledby')!;

      expect(el.querySelector(`#${labelledBy}`)?.textContent).toContain('01. Elige una categoría');
      expect(el.querySelectorAll('[role="radiogroup"] svg').length).toBe(3);
      el.querySelectorAll('[role="radiogroup"] svg').forEach((svg) =>
        expect(svg.closest('[aria-hidden="true"]')).not.toBeNull(),
      );
    });

    it('should show the translated category labels', () => {
      const labels = Array.from(el.querySelectorAll('[role="radiogroup"] label')).map((l) =>
        l.textContent?.trim(),
      );

      expect(labels).toEqual(['Joyería', 'Accesorios', 'Tote bags']);
    });

    it('should move the selection with the arrow keys', async () => {
      radios()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await fixture.whenStable();

      expect(
        radios()
          .filter((r) => r.checked)
          .map((r) => r.value),
      ).toEqual(['accessories']);
    });
  });

  describe('description', () => {
    const doc = () => TestBed.inject(DOCUMENT);
    let openSpy: jasmine.Spy;
    beforeEach(() => {
      openSpy = spyOn(doc().defaultView!, 'open').and.returnValue(null);
    });

    it('should be labelled, required and capped at the maximum', () => {
      expect(el.querySelector('label[for="customize-description"]')?.textContent).toContain(
        '02. Cuéntanos lo que necesitas',
      );
      expect(description().required).toBeTrue();
      expect(description().getAttribute('aria-required')).toBe('true');
      expect(description().getAttribute('maxlength')).toBe(String(CUSTOMIZE_MAX_LENGTH));
      expect(description().rows).toBe(6);
    });

    it('should show no error before the first submit attempt', () => {
      expect(errorText()).toBeNull();
    });

    it('should reject an empty description, open nothing and focus the field', async () => {
      await submit();

      expect(errorText()).toBe('Cuéntanos qué pieza tienes en mente.');
      expect(description().getAttribute('aria-invalid')).toBe('true');
      expect(description().getAttribute('aria-describedby')).toBe('customize-description-message');
      expect(openSpy).not.toHaveBeenCalled();
      expect(doc().activeElement).toBe(description());
    });

    it('should reject a description made only of blanks', async () => {
      await type('      ');
      await submit();

      expect(errorText()).toBe('Cuéntanos qué pieza tienes en mente.');
      expect(openSpy).not.toHaveBeenCalled();
    });

    it('should refuse a description longer than the maximum, with the limit in the message', async () => {
      // El campo la corta con `maxlength` al teclear; el valor largo llega aqui pegado por codigo.
      fixture.componentInstance.setDescription('a'.repeat(CUSTOMIZE_MAX_LENGTH + 1));
      await submit();

      expect(errorText()).toContain(String(CUSTOMIZE_MAX_LENGTH));
      expect(openSpy).not.toHaveBeenCalled();
    });

    it('should accept a description of exactly the maximum', async () => {
      await type('a'.repeat(CUSTOMIZE_MAX_LENGTH));
      await submit();

      expect(openSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear the error live once the person corrects the field', async () => {
      await submit();
      expect(errorText()).not.toBeNull();

      await type('Un colgante');

      expect(errorText()).toBeNull();
    });
  });

  describe('notice, button and data line', () => {
    it('should keep the notice, then the button, then the data line, in DOM order', () => {
      const callout = formEl().querySelector('app-callout') as Element;
      const button = formEl().querySelector('app-button') as Element;
      const note = live().querySelector('p') as Element;

      expect(callout).not.toBeNull();
      expect(callout.textContent).toContain('no queda formalizado');
      expect(
        callout.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(button.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('should make the button a full-width submit with a decorative arrow', () => {
      expect(submitButton().type).toBe('submit');
      expect(submitButton().textContent).toContain('Abrir WhatsApp con mi idea');
      expect(submitButton().querySelector('[aria-hidden="true"]')?.textContent).toBe('→');
    });

    it('should say that WhatsApp opens and that the site keeps nothing, inside the live region', () => {
      expect(live().textContent).toContain('Se abre WhatsApp');
      expect(live().textContent).toContain('no guarda tus datos');
    });

    it('should link the privacy policy after the data line, with a 44px target, in es and en', async () => {
      const link = () =>
        live().querySelector<HTMLAnchorElement>('a[href="/politica-de-privacidad"]')!;
      const note = Array.from(live().querySelectorAll('p')).find((p) =>
        p.textContent?.includes('no guarda tus datos'),
      ) as Element;

      expect(link().textContent?.trim()).toBe('Política de privacidad');
      expect(link().className).toContain('min-h-11');
      expect(link().className).toContain('underline');
      expect(note.textContent).toContain('WhatsApp');
      expect(note.compareDocumentPosition(link()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();

      expect(link().textContent?.trim()).toBe('Privacy policy');
      expect(link().getAttribute('href')).toBe('/politica-de-privacidad');
    });

    it('should send the data nowhere but the WhatsApp URL', async () => {
      const urls: string[] = [];
      const record = (url: unknown) => urls.push(String(url));
      spyOn(window, 'fetch').and.callFake((input) => {
        record(input);
        return Promise.resolve(new Response());
      });
      const xhrOpen = spyOn(XMLHttpRequest.prototype, 'open').and.callFake(((
        _method: string,
        url: string | URL,
      ) => record(url)) as never);
      spyOn(navigator, 'sendBeacon').and.callFake((url) => {
        record(url);
        return true;
      });
      const openSpy = spyOn(TestBed.inject(DOCUMENT).defaultView!, 'open').and.returnValue(null);

      await type('Un colgante & algo más');
      await submit();

      expect(openSpy).toHaveBeenCalledTimes(1);
      expect(xhrOpen).not.toHaveBeenCalled();
      expect(urls.length).toBe(0);
      expect(String(openSpy.calls.mostRecent().args[0]).startsWith('https://wa.me/')).toBeTrue();
    });
  });

  describe('submission', () => {
    const doc = () => TestBed.inject(DOCUMENT);
    let openSpy: jasmine.Spy;
    const text = () => decodeURIComponent(openSpy.calls.mostRecent().args[0].split('?text=')[1]);
    const DESCRIPTION = 'Un colgante & dos pendientes #1\nGracias 🌿';

    beforeEach(() => {
      openSpy = spyOn(doc().defaultView!, 'open').and.returnValue(null);
    });

    it('should open WhatsApp in a new tab with the shop number, the category label and the description', async () => {
      radios()[2].click();
      await fixture.whenStable();
      await type(DESCRIPTION);
      await submit();

      expect(openSpy).toHaveBeenCalledTimes(1);
      const [url, target, features] = openSpy.calls.mostRecent().args;
      expect(target).toBe('_blank');
      expect(features).toBe('noopener,noreferrer');
      expect(
        url.startsWith(`https://wa.me/${environment.contact.whatsappNumber}?text=`),
      ).toBeTrue();
      expect(text()).toContain('Categoría: Tote bags');
      expect(text()).toContain(DESCRIPTION);
      expect(text()).not.toContain('totes');
    });

    it('should write the draft in the active language', async () => {
      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();
      await type('A pendant');
      await submit();

      expect(text()).toContain('I am writing from the Sublime website');
      expect(text()).toContain('Category: Jewellery');
    });

    it('should show a polite live panel with a fallback link to the same URL', async () => {
      expect(live().querySelector('a[href^="https://wa.me"]')).toBeNull();

      await type(DESCRIPTION);
      await submit();

      const link = live().querySelector('a[href^="https://wa.me"]') as HTMLAnchorElement;
      expect(live().textContent).toContain('Hemos intentado abrir WhatsApp');
      expect(live().textContent).toContain('cuando pulses enviar allí');
      expect(link.getAttribute('href')).toBe(openSpy.calls.mostRecent().args[0]);
      expect(link.textContent).toContain('Abrir WhatsApp de nuevo');
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.querySelector('.sr-only')?.textContent).toContain('se abre en una pestaña nueva');
    });

    it('should drop the panel when the description or the category changes, so the link never points at an old draft', async () => {
      await type(DESCRIPTION);
      await submit();
      expect(live().querySelector('a[href^="https://wa.me"]')).not.toBeNull();

      await type('Otra idea distinta');
      expect(live().querySelector('a[href^="https://wa.me"]')).toBeNull();
      expect(live().textContent).not.toContain('Hemos intentado abrir');

      await submit();
      expect(live().querySelector('a[href^="https://wa.me"]')).not.toBeNull();
      radios()[1].click();
      await fixture.whenStable();
      expect(live().querySelector('a[href^="https://wa.me"]')).toBeNull();
    });

    it('should bring the panel into view without moving the focus or animating', async () => {
      const scroll = spyOn(Element.prototype, 'scrollIntoView');
      await type(DESCRIPTION);
      description().focus();
      await submit();

      const panel = el.querySelector('#customize-sent') as HTMLElement;
      expect(panel).not.toBeNull();
      expect(scroll).toHaveBeenCalledTimes(1);
      expect(scroll.calls.mostRecent().object).toBe(panel);
      expect(scroll.calls.mostRecent().args[0]).toEqual({ block: 'nearest', behavior: 'instant' });
      expect(doc().activeElement).toBe(description());
    });

    it('should not scroll anywhere when the submission is invalid', async () => {
      const scroll = spyOn(Element.prototype, 'scrollIntoView');
      await submit();

      expect(scroll).not.toHaveBeenCalled();
    });

    it('should keep what the person wrote and chose', async () => {
      radios()[1].click();
      await fixture.whenStable();
      await type(DESCRIPTION);
      await submit();

      expect(description().value).toBe(DESCRIPTION);
      expect(
        radios()
          .filter((r) => r.checked)
          .map((r) => r.value),
      ).toEqual(['accessories']);
    });

    it('should not throw when there is no window to open, as on the server', async () => {
      await type(DESCRIPTION);
      Object.defineProperty(doc(), 'defaultView', { value: null, configurable: true });

      try {
        await expectAsync(submit()).toBeResolved();
      } finally {
        delete (doc() as { defaultView?: unknown }).defaultView;
      }
      expect(live().querySelector('a[href^="https://wa.me"]')).not.toBeNull();
    });

    /**
     * Nada de lo que la pagina muestra tras el envio, ni la etiqueta del boton, puede afirmar
     * que algo ha sido enviado, recibido, entregado o iniciado: la pagina no puede saberlo.
     */
    it('should never claim the message was sent, received, delivered or started, in both languages', async () => {
      const forbidden =
        /(?<![\p{L}])(enviad[oa]s?|recibid[oa]s?|entregad[oa]s?|iniciad[oa]s?|sent|received|delivered|started)(?![\p{L}])/iu;
      await type(DESCRIPTION);
      await submit();

      const visibleAfterSending = () =>
        `${live().textContent} ${submitButton().textContent} ${
          el.querySelector('app-callout')?.textContent
        }`;
      const spanish = visibleAfterSending();
      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();
      const english = visibleAfterSending();

      expect(spanish).toContain('Hemos intentado abrir');
      expect(english).toContain('We tried to open');
      expect(spanish).not.toMatch(forbidden);
      expect(english).not.toMatch(forbidden);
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
      // El asterisco, la flecha, el contador y «Tote bags» no cambian de idioma.
      const same = new Set(['*', '→', `0 / ${CUSTOMIZE_MAX_LENGTH}`, 'Tote bags']);

      const transloco = TestBed.inject(TranslocoService);
      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Customise your piece');
      expect(el.querySelector('img')?.getAttribute('alt')).toContain('daisy');
      for (const text of visible()) {
        if (same.has(text)) continue;
        expect(spanish.has(text)).withContext(text).toBeFalse();
      }

      transloco.setActiveLang('es');
      await fixture.whenStable();
      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Personaliza tu pieza');
    });
  });

  describe('translations', () => {
    const flatten = (node: object, prefix: string): string[] =>
      Object.entries(node).flatMap(([key, value]) =>
        typeof value === 'object' && value !== null
          ? flatten(value, `${prefix}${key}.`)
          : [`${prefix}${key}`],
      );

    /** Lista cerrada de claves que la pagina usa: una huerfana o ausente rompe el test. */
    const USED = [
      'title',
      'subtitle',
      'image_alt',
      'craft.title',
      'craft.body',
      'craft.tags.handmade',
      'craft.tags.unique',
      'steps.category',
      'steps.description',
      'categories.jewellery',
      'categories.accessories',
      'categories.totes',
      'description.placeholder',
      'description.hint',
      'errors.descriptionRequired',
      'errors.tooLong',
      'legalNotice',
      'form.submit',
      'dataNote',
      'sent.body',
      'sent.again',
      'newTab',
      'draft.greeting',
      'draft.category',
      'draft.description',
      // Textos de las opciones, derivados de las constantes. El formulario que los pinta llega con
      // la tarea 4.1 de `customize-redesign`.
      ...Object.values(CUSTOMIZE_PIECES)
        .flat()
        .map((key) => `pieces.${key}`),
      ...CUSTOMIZE_FINISHES.map(({ key }) => `finishes.${key}`),
      ...CUSTOMIZE_COLOUR_FAMILIES.flatMap((family) => [
        `families.${family.key}`,
        ...family.colours.map(({ key }) => `colours.${key}`),
      ]),
      `colours.${CUSTOMIZE_CLEAR_COLOUR.key}`,
    ].map((key) => `customize.${key}`);

    it('should carry exactly the same customize keys in Spanish and English', () => {
      expect(flatten(en.customize, 'customize.').sort()).toEqual(
        flatten(es.customize, 'customize.').sort(),
      );
    });

    it('should have no customize key the page does not use, and use none that is missing', () => {
      expect(flatten(es.customize, 'customize.').sort()).toEqual([...USED].sort());
    });

    it('should translate every used key in both languages, with no empty text', () => {
      const transloco = TestBed.inject(TranslocoService);
      const same = new Set(['customize.categories.totes', 'customize.pieces.choker']);

      for (const key of USED) {
        const spanish = transloco.translate(key, {}, 'es');
        const english = transloco.translate(key, {}, 'en');
        expect(spanish.trim()).withContext(key).not.toBe('');
        expect(spanish).withContext(`${key} (es)`).not.toBe(key);
        expect(english).withContext(`${key} (en)`).not.toBe(key);
        if (!same.has(key)) expect(english).withContext(`${key} igual`).not.toBe(spanish);
      }
    });

    it('should carry the SEO, navigation and footer keys in both languages', () => {
      for (const dict of [es, en]) {
        expect(dict.seo.customize.title.length).toBeGreaterThan(0);
        expect(dict.seo.customize.description.length).toBeGreaterThan(0);
        expect(dict.nav.customize.length).toBeGreaterThan(0);
        expect(dict.footer.links.customize.length).toBeGreaterThan(0);
      }
    });
  });
});
