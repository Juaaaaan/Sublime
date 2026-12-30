import { DOCUMENT } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { Customize } from './customize';
import {
  CUSTOMIZE_CATEGORIES,
  CUSTOMIZE_CLEAR_COLOUR,
  CUSTOMIZE_COLOUR_FAMILIES,
  CUSTOMIZE_FINISHES,
  CUSTOMIZE_PIECES,
} from './consts/customize-options.const';
import { CUSTOMIZE_MODELS } from './consts/customize-preview.const';
import { CUSTOMIZE_MAX_LENGTH, CUSTOMIZE_NAME_MAX_LENGTH } from './consts/customize-form.const';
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
  let openSpy: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Customize, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideRouter([])],
    }).compileComponents();

    openSpy = spyOn(TestBed.inject(DOCUMENT).defaultView!, 'open').and.returnValue(null);
    fixture = TestBed.createComponent(Customize);
    el = fixture.nativeElement;
    document.body.appendChild(el);
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el.remove());

  const doc = () => TestBed.inject(DOCUMENT);
  const formEl = () => el.querySelector('form') as HTMLFormElement;
  const groups = () => Array.from(el.querySelectorAll<HTMLElement>('[role="radiogroup"]'));
  /** 0 categoria, 1 pieza, 2 fornitura, 3 color. */
  const radios = (group: number) =>
    Array.from(groups()[group].querySelectorAll<HTMLInputElement>('input[type="radio"]'));
  const values = (group: number) => radios(group).map((r) => r.value);
  const checked = (group: number) =>
    radios(group)
      .filter((r) => r.checked)
      .map((r) => r.value);
  const field = (name: 'name' | 'phone' | 'idea') =>
    el.querySelector(`#customize-${name}`) as HTMLInputElement;
  const submitButton = () => formEl().querySelector('button[type="submit"]') as HTMLButtonElement;
  const toggle = () => el.querySelector('button[aria-expanded]') as HTMLButtonElement;
  const live = () => el.querySelector('[aria-live="polite"]') as HTMLElement;
  const waLink = () => live().querySelector<HTMLAnchorElement>('a[href^="https://wa.me"]');
  const summary = () =>
    Array.from(el.querySelectorAll('[data-section="summary"] dd')).map((dd) =>
      dd.textContent?.trim(),
    );
  const text = () => decodeURIComponent(openSpy.calls.mostRecent().args[0].split('?text=')[1]);

  async function type(name: 'name' | 'phone' | 'idea', value: string): Promise<void> {
    field(name).value = value;
    field(name).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }
  async function choose(group: number, value: string): Promise<void> {
    radios(group)
      .find((r) => r.value === value)!
      .click();
    await fixture.whenStable();
  }
  async function click(element: HTMLElement): Promise<void> {
    element.click();
    await fixture.whenStable();
  }
  async function submit(): Promise<void> {
    formEl().dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }
  async function toEnglish(): Promise<void> {
    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();
  }
  const errorText = (name: string) =>
    el.querySelector(`#customize-${name}-message[role="alert"]`)?.textContent?.trim() ?? null;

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
      expect(el.querySelector('[style*="background"]')).toBeNull();
    });

    it('should draw the photo from the repository, filling its box, with a real alt', () => {
      const images = Array.from(el.querySelectorAll('img'));

      expect(images.length).toBe(1);
      const img = images[0];
      expect(img.getAttribute('src')).toContain('images/home/');
      expect(img.hasAttribute('width')).toBeFalse();
      expect(img.getAttribute('sizes')).toBeTruthy();
      expect(img.getAttribute('fetchpriority')).toBe('high');
      expect(img.getAttribute('alt')).toContain('margarita seca');
    });

    it('should lay out a 12-track grid split 5/7, side column left, from the same row', async () => {
      const { doc, dispose } = await renderAtDesktop(el.innerHTML);

      try {
        const view = doc.defaultView!;
        const grid = doc.body.firstElementChild!.querySelector('.grid') as HTMLElement;
        const [main, side] = Array.from(grid.children) as HTMLElement[];

        expect(main.querySelector('form')).not.toBeNull();
        expect(side.tagName).toBe('ASIDE');
        expect(view.getComputedStyle(grid).gridTemplateColumns.split(' ').length).toBe(12);

        const sideBox = side.getBoundingClientRect();
        const mainBox = main.getBoundingClientRect();
        expect(sideBox.width).toBeCloseTo((5 * (1136 - 11 * 24)) / 12 + 4 * 24, 0);
        expect(mainBox.width).toBeCloseTo((7 * (1136 - 11 * 24)) / 12 + 6 * 24, 0);
        expect(sideBox.left).toBeLessThan(mainBox.left);
        expect(sideBox.top).toBeCloseTo(mainBox.top, 0);
      } finally {
        dispose();
      }
    });

    it('should put the form before the side column on a narrow screen', () => {
      const form = el.querySelector('form') as HTMLElement;
      const aside = el.querySelector('aside') as HTMLElement;

      expect(window.innerWidth).toBeLessThan(1024);
      expect(form.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        aside.getBoundingClientRect().top + 1,
      );
      expect(form.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('should keep every focusable control out of the side column', () => {
      const aside = el.querySelector('aside') as HTMLElement;

      expect(aside.querySelectorAll('a, button, input, select, textarea, [tabindex]').length).toBe(
        0,
      );
    });

    it('should state shipping and hand delivery from the shop constants, without lead times or prices', () => {
      const guarantees = el.querySelector('[data-section="guarantees"]')!.textContent!;

      expect(guarantees).toMatch(/3,99\s€/);
      expect(guarantees).toMatch(/45\s€/);
      expect(guarantees).toContain(
        'Perales de Tajuña, Tielmes, Morata de Tajuña y Arganda del Rey',
      );
      expect(el.textContent).not.toMatch(/laborables|48\s?h|níquel|color para siempre|al agua/i);
    });

    it('should link to the tote bags, outside the categories', () => {
      const link = el.querySelector('a[href="/tote-bags"]')!;

      expect(link.textContent).toContain('tote bag');
      expect(link.closest('[role="radiogroup"]')).toBeNull();
      expect(link.className).toContain('min-h-11');
    });
  });

  describe('choices', () => {
    it('should expose four labelled radio groups with jewellery, earrings, gold and clear marked', () => {
      const labels = groups().map((g) =>
        el.querySelector(`#${g.getAttribute('aria-labelledby')}`)?.textContent?.trim(),
      );

      expect(labels).toEqual([
        '01. Elige una categoría',
        '02. Elige la pieza',
        '03. Elige la fornitura',
        '04. Elige el color',
      ]);
      expect(values(0)).toEqual([...CUSTOMIZE_CATEGORIES]);
      expect([0, 1, 2, 3].map(checked)).toEqual([
        ['jewellery'],
        ['earrings'],
        ['gold'],
        ['transparent'],
      ]);
    });

    it('should draw decorative icons on the two categories', () => {
      const icons = groups()[0].querySelectorAll('svg');

      expect(icons.length).toBe(2);
      icons.forEach((svg) => expect(svg.closest('[aria-hidden="true"]')).not.toBeNull());
    });

    it('should move the category with the arrow keys', async () => {
      radios(0)[0].dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      );
      await fixture.whenStable();

      expect(checked(0)).toEqual(['accessories']);
    });

    it('should offer the pieces of the category and mark its first one when it changes', async () => {
      expect(values(1)).toEqual([...CUSTOMIZE_PIECES.jewellery]);
      await choose(1, 'choker');

      await choose(0, 'accessories');
      expect(values(1)).toEqual(['keyring']);
      expect(checked(1)).toEqual(['keyring']);

      await choose(0, 'jewellery');
      expect(checked(1)).toEqual(['earrings']);
    });

    it('should name every colour, warn that swatches are a guide and show 12 pigments', () => {
      const group = groups()[3];

      expect(values(3).length).toBe(13);
      expect(group.textContent).toContain('Verdes');
      expect(group.textContent).toContain('Azules y morados');
      expect(group.textContent).toContain('Verde pálido');
      expect(group.textContent).toContain('Pale Green');
      expect(el.textContent).toContain('Las muestras son orientativas');
    });

    it('should unfold the other 18 colours with a button outside the group', async () => {
      expect(toggle().getAttribute('aria-expanded')).toBe('false');
      expect(toggle().textContent?.trim()).toBe('Ver 18 colores más');
      expect(toggle().closest('[role="radiogroup"]')).toBeNull();

      await click(toggle());

      expect(toggle().getAttribute('aria-expanded')).toBe('true');
      expect(toggle().textContent?.trim()).toBe('Ver menos colores');
      expect(values(3).length).toBe(31);
    });

    it('should scroll the toggle into view, without animation, after unfolding and folding', async () => {
      const scroll = spyOn(toggle(), 'scrollIntoView');

      await click(toggle());
      await click(toggle());

      expect(scroll.calls.allArgs()).toEqual([
        [{ block: 'nearest', behavior: 'instant' }],
        [{ block: 'nearest', behavior: 'instant' }],
      ]);
    });

    it('should keep a folded colour in the list, checked, in the summary and in the message', async () => {
      await click(toggle());
      await choose(3, 'coffee');
      await click(toggle());

      expect(values(3).length).toBe(14);
      expect(checked(3)).toEqual(['coffee']);
      expect(summary()[3]).toBe('Café castaño');

      await type('name', 'Ana');
      await submit();
      expect(text()).toContain('Color: Café castaño (Coffee)');

      await choose(3, 'transparent');
      expect(values(3).length).toBe(13);
    });
  });

  describe('models', () => {
    const img = () => el.querySelector<HTMLImageElement>('aside img')!;

    it('should offer the three chokers, the first checked, and show its photo', async () => {
      await choose(1, 'choker');

      expect(values(2)).toEqual(['astral', 'caramelo', 'ambar']);
      expect(checked(2)).toEqual(['astral']);
      expect(img().getAttribute('src')).toContain('models/choker-astral.webp');
      expect(img().alt).toBe(es.customize.models.astral);
      expect(summary()).toEqual(['Joyería', 'Choker', 'Astral', 'Dorada', 'Transparente']);
    });

    it('should follow the chosen model, whatever the finish and colour', async () => {
      await choose(1, 'choker');
      await choose(2, 'ambar');
      await choose(3, 'silver');

      expect(img().getAttribute('src')).toContain('models/choker-ambar.webp');
      expect(el.querySelector('[data-preview-notice]')!.textContent).toContain(
        es.customize.preview.modelNotice,
      );
    });

    it('should show the earcuff model and drop the selector on a piece without models', async () => {
      await choose(1, 'earcuff');
      expect(values(2)).toEqual(['nyx']);
      expect(img().getAttribute('src')).toContain('models/earcuff-nyx.webp');

      await choose(1, 'pendants');
      expect(groups().length).toBe(4);
      expect(summary()).toEqual(['Joyería', 'Colgantes', 'Dorada', 'Transparente']);
      expect(el.querySelector('[data-preview-notice]')).toBeNull();
    });
  });

  describe('summary', () => {
    it('should follow every choice by its translated name', async () => {
      expect(summary()).toEqual(['Joyería', 'Pendientes', 'Dorada', 'Transparente']);

      await choose(0, 'accessories');
      await choose(2, 'silver');
      await choose(3, 'deepBlue');
      expect(summary()).toEqual([
        'Accesorios',
        'Llavero con inicial o botánico',
        'Plateada',
        'Azul profundo',
      ]);

      await toEnglish();
      expect(summary()).toEqual([
        'Accessories',
        'Initial or botanical keyring',
        'Silver-tone',
        'Deep blue',
      ]);
    });

    it('should not be a live region', () => {
      expect(el.querySelector('[data-section="summary"]')!.closest('[aria-live]')).toBeNull();
    });
  });

  describe('text fields', () => {
    it('should label them, require only the name and set autocomplete', () => {
      for (const name of ['name', 'phone', 'idea'] as const) {
        expect(el.querySelector(`label[for="customize-${name}"]`))
          .withContext(name)
          .not.toBeNull();
      }
      expect(field('name').required).toBeTrue();
      expect(field('phone').required).toBeFalse();
      expect(field('idea').required).toBeFalse();
      expect(field('name').getAttribute('autocomplete')).toBe('name');
      expect(field('phone').getAttribute('autocomplete')).toBe('tel');
      expect(field('phone').type).toBe('tel');
      expect(field('idea').getAttribute('maxlength')).toBe(String(CUSTOMIZE_MAX_LENGTH));
    });

    it('should refuse a missing or blank name, open nothing and focus the field', async () => {
      expect(errorText('name')).toBeNull();

      for (const value of ['', '   ']) {
        await type('name', value);
        await submit();

        expect(errorText('name')).toBe('Escribe tu nombre.');
        expect(field('name').getAttribute('aria-invalid')).toBe('true');
        expect(field('name').getAttribute('aria-describedby')).toBe('customize-name-message');
        expect(doc().activeElement).toBe(field('name'));
      }
      expect(openSpy).not.toHaveBeenCalled();

      await type('name', 'Ana');
      expect(errorText('name')).toBeNull();
    });

    it('should refuse a wrong phone and focus it', async () => {
      await type('name', 'Ana');
      await type('phone', '1234');
      await submit();

      expect(errorText('phone')).toContain('de 9 a 15 cifras');
      expect(doc().activeElement).toBe(field('phone'));
      expect(openSpy).not.toHaveBeenCalled();
    });

    it('should refuse texts over their maximum, naming the limit, and focus the first', async () => {
      fixture.componentInstance.setField('name', 'a'.repeat(CUSTOMIZE_NAME_MAX_LENGTH + 1));
      fixture.componentInstance.setField('idea', 'a'.repeat(CUSTOMIZE_MAX_LENGTH + 1));
      await fixture.whenStable();
      await submit();

      expect(errorText('name')).toContain(String(CUSTOMIZE_NAME_MAX_LENGTH));
      expect(errorText('idea')).toContain(String(CUSTOMIZE_MAX_LENGTH));
      expect(doc().activeElement).toBe(field('name'));

      await type('name', 'Ana');
      await submit();
      expect(doc().activeElement).toBe(field('idea'));
      expect(openSpy).not.toHaveBeenCalled();
    });
  });

  describe('submission', () => {
    const IDEA = 'Un colgante & dos pendientes #1\nGracias 🌿';

    it('should open WhatsApp in a new tab with the shop number and every choice by name', async () => {
      await choose(1, 'choker');
      await choose(3, 'silver');
      await choose(4, 'paleGreen');
      await type('name', 'Ana');
      await type('phone', '612 345 678');
      await type('idea', IDEA);
      await submit();

      expect(openSpy).toHaveBeenCalledTimes(1);
      const [url, target, features] = openSpy.calls.mostRecent().args;
      expect(target).toBe('_blank');
      expect(features).toBe('noopener,noreferrer');
      expect(
        url.startsWith(`https://wa.me/${environment.contact.whatsappNumber}?text=`),
      ).toBeTrue();
      expect(text()).toContain(
        'Categoría: Joyería\nPieza: Choker\nModelo: Astral\nFornitura: Plateada\nColor: Verde pálido (Pale Green)',
      );
      expect(text()).toContain('Nombre: Ana\nTeléfono: 612345678');
      expect(text()).toContain(IDEA);
      expect(text()).not.toMatch(/jewellery|silver|paleGreen/);
    });

    it('should write only the name when the optional fields are empty', async () => {
      await type('name', 'Ana');
      await submit();

      expect(text().endsWith('Color: Transparente\n\nNombre: Ana')).toBeTrue();
    });

    it('should write the draft in the active language, without repeating the pigment name', async () => {
      await toEnglish();
      await choose(3, 'deepBlue');
      await type('name', 'Ana');
      await submit();

      expect(text()).toContain('I am writing from the Sublime website');
      expect(text()).toContain('Category: Jewellery');
      expect(text()).toContain('Colour: Deep blue\n');
    });

    it('should show a polite live panel with a fallback link to the same URL', async () => {
      expect(waLink()).toBeNull();

      await type('name', 'Ana');
      await submit();

      const link = waLink()!;
      expect(live().textContent).toContain('Hemos intentado abrir WhatsApp');
      expect(link.getAttribute('href')).toBe(openSpy.calls.mostRecent().args[0]);
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.querySelector('.sr-only')?.textContent).toContain('se abre en una pestaña nueva');
    });

    it('should drop the panel when any field or choice changes', async () => {
      await type('name', 'Ana');
      const changes = [
        () => type('name', 'Eva'),
        () => type('phone', '612345678'),
        () => type('idea', 'otra'),
        () => choose(1, 'choker'),
        () => choose(2, 'ambar'),
        () => choose(3, 'silver'),
        () => choose(4, 'pureBlue'),
        () => choose(0, 'accessories'),
      ];

      for (const [index, change] of changes.entries()) {
        await submit();
        expect(waLink()).withContext(`${index}`).not.toBeNull();
        await change();
        expect(waLink()).withContext(`${index}`).toBeNull();
      }
    });

    it('should keep what the person wrote and bring the panel into view without moving focus', async () => {
      const scroll = spyOn(Element.prototype, 'scrollIntoView');
      await type('name', 'Ana');
      await type('idea', IDEA);
      field('idea').focus();
      await submit();

      expect(field('idea').value).toBe(IDEA);
      expect(scroll).toHaveBeenCalledTimes(1);
      expect(scroll.calls.mostRecent().object).toBe(el.querySelector('#customize-sent')!);
      expect(scroll.calls.mostRecent().args[0]).toEqual({ block: 'nearest', behavior: 'instant' });
      expect(doc().activeElement).toBe(field('idea'));
    });

    it('should not throw when there is no window to open, as on the server', async () => {
      await type('name', 'Ana');
      Object.defineProperty(doc(), 'defaultView', { value: null, configurable: true });

      try {
        await expectAsync(submit()).toBeResolved();
      } finally {
        delete (doc() as { defaultView?: unknown }).defaultView;
      }
      expect(waLink()).not.toBeNull();
    });

    it('should send the data nowhere but the WhatsApp URL and store nothing', async () => {
      const fetchSpy = spyOn(window, 'fetch').and.resolveTo(new Response());
      const xhr = spyOn(XMLHttpRequest.prototype, 'open');
      const beacon = spyOn(navigator, 'sendBeacon').and.returnValue(true);
      const store = spyOn(Storage.prototype, 'setItem');

      await type('name', 'Ana');
      await type('phone', '612345678');
      await submit();

      expect(openSpy).toHaveBeenCalledTimes(1);
      expect(fetchSpy).not.toHaveBeenCalled();
      expect(xhr).not.toHaveBeenCalled();
      expect(beacon).not.toHaveBeenCalled();
      expect(store).not.toHaveBeenCalled();
    });

    /**
     * Nada de lo que la pagina muestra tras el envio, ni la etiqueta del boton, puede afirmar
     * que algo ha sido enviado, recibido, entregado o iniciado: la pagina no puede saberlo.
     */
    it('should never claim the message was sent, received, delivered or started, in both languages', async () => {
      const forbidden =
        /(?<![\p{L}])(enviad[oa]s?|recibid[oa]s?|entregad[oa]s?|iniciad[oa]s?|sent|received|delivered|started)(?![\p{L}])/iu;
      await type('name', 'Ana');
      await submit();

      const visibleAfterSending = () =>
        `${live().textContent} ${submitButton().textContent} ${
          el.querySelector('app-callout')?.textContent
        }`;
      const spanish = visibleAfterSending();
      await toEnglish();
      const english = visibleAfterSending();

      expect(spanish).toContain('Hemos intentado abrir');
      expect(english).toContain('We tried to open');
      expect(spanish).not.toMatch(forbidden);
      expect(english).not.toMatch(forbidden);
    });
  });

  describe('notice, button and data line', () => {
    it('should keep the notice, then the button, then the data line and the privacy link', () => {
      const order = [
        formEl().querySelector('app-callout')!,
        formEl().querySelector('app-button')!,
        live().querySelector('p')!,
        live().querySelector('a[href="/politica-de-privacidad"]')!,
      ];

      for (let i = 1; i < order.length; i++) {
        expect(
          order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
      }
      expect(order[0].textContent).toContain('no queda formalizado');
      expect(order[2].textContent).toContain('no guarda tus datos');
      expect((order[3] as HTMLElement).className).toContain('min-h-11');
      expect(submitButton().querySelector('[aria-hidden="true"]')?.textContent).toBe('→');
    });
  });

  describe('language', () => {
    it('should follow the active language, with no Spanish left over in English', async () => {
      await click(toggle());
      const visible = () => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const texts: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const value = node.textContent?.trim() ?? '';
          if (value.length > 0) texts.push(value);
        }
        return texts;
      };
      const spanish = new Set(visible());
      // El asterisco, la flecha, el contador, «Choker» y los nombres propios de pigmento.
      const same = new Set([
        '*',
        '→',
        `0 / ${CUSTOMIZE_MAX_LENGTH}`,
        'Choker',
        ...CUSTOMIZE_COLOUR_FAMILIES.flatMap((f) => f.colours.map((c) => c.pigment as string)),
      ]);

      await toEnglish();

      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Customise your piece');
      expect(el.querySelector('img')?.getAttribute('alt')).toContain('daisy');
      for (const value of visible()) {
        if (same.has(value)) continue;
        expect(spanish.has(value)).withContext(value).toBeFalse();
      }
    });
  });

  describe('gaps between choices, language and limits', () => {
    it('should keep a folded colour, and only it, through repeated folds and a category change', async () => {
      await click(toggle());
      await choose(3, 'zinc');

      for (let i = 0; i < 3; i++) {
        await click(toggle());
        expect(checked(3)).toEqual(['zinc']);
      }
      expect(toggle().getAttribute('aria-expanded')).toBe('false');
      await choose(0, 'accessories');

      expect(values(3).length).toBe(14);
      expect(checked(3)).toEqual(['zinc']);
      expect(summary()).toEqual([
        'Accesorios',
        'Llavero con inicial o botánico',
        'Dorada',
        'Gris zinc',
      ]);
    });

    it('should keep what was chosen and typed when the language changes mid-form, and translate errors and draft', async () => {
      await click(toggle());
      await choose(3, 'coffee');
      await click(toggle());
      await type('name', 'Ana');
      await type('phone', '12');
      await submit();

      await toEnglish();

      expect(field('name').value).toBe('Ana');
      expect(field('phone').value).toBe('12');
      expect(checked(3)).toEqual(['coffee']);
      expect(errorText('phone')).toContain('9 to 15 digits');
      await type('phone', '');
      await submit();
      expect(text()).toContain('Category: Jewellery');
      expect(text()).toContain('Colour: Coffee\n\nName: Ana');
      expect(text()).not.toMatch(/Categoría|Joyería|Café/);
    });

    it('should build a complete link with every field typed to its maximum, with emojis, & and #', async () => {
      const name = '🌿'.repeat(CUSTOMIZE_NAME_MAX_LENGTH / 2);
      const idea = '&#%+?=\n' + '€'.repeat(CUSTOMIZE_MAX_LENGTH - 7);
      expect(idea.length).toBe(CUSTOMIZE_MAX_LENGTH);

      await type('name', name);
      await type('phone', '+123456789012345');
      await type('idea', idea);
      await submit();

      expect(openSpy).toHaveBeenCalledTimes(1);
      expect(text()).toContain(`Nombre: ${name}\nTeléfono: +123456789012345`);
      expect(text().endsWith(idea)).toBeTrue();
      expect((openSpy.calls.mostRecent().args[0] as string).length).toBeLessThan(8000);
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
      'steps.category',
      'steps.piece',
      'steps.finish',
      'steps.colour',
      'steps.details',
      'steps.model',
      'categories.jewellery',
      'categories.accessories',
      'fields.name',
      'fields.phone',
      'fields.phoneHint',
      'fields.idea',
      'fields.ideaPlaceholder',
      'fields.ideaHint',
      'errors.nameRequired',
      'errors.phoneInvalid',
      'errors.tooLong',
      'colourNotice',
      'moreColours',
      'fewerColours',
      'summary.title',
      'summary.category',
      'summary.piece',
      'summary.finish',
      'summary.colour',
      'summary.model',
      'preview.modelNotice',
      'draft.model',
      ...Object.values(CUSTOMIZE_MODELS)
        .flat()
        .map(({ key }) => `models.${key}`),
      'guarantees.title',
      'guarantees.unique',
      'guarantees.shipping',
      'guarantees.hand',
      'legalNotice',
      'form.submit',
      'dataNote',
      'preview.alt',
      'preview.notice',
      'sent.body',
      'sent.again',
      'newTab',
      'totesLink',
      'draft.greeting',
      'draft.category',
      'draft.piece',
      'draft.finish',
      'draft.colour',
      'draft.name',
      'draft.phone',
      'draft.idea',
      // Textos de las opciones, derivados de las constantes.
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
      const same = new Set(['customize.pieces.choker', 'customize.draft.idea']);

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
        expect(dict.seo.customize.description).toMatch(/color|colour/);
        expect(dict.seo.customize.description.length).toBeLessThanOrEqual(160);
        expect(dict.nav.customize.length).toBeGreaterThan(0);
        expect(dict.footer.links.customize.length).toBeGreaterThan(0);
      }
    });
  });
});
