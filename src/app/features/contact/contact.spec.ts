import { DOCUMENT } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { Contact } from './contact';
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
      providers: [provideRouter([])],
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

    it('should render a form that can send messages', () => {
      const form = el.querySelector('form');

      expect(form).not.toBeNull();
      expect(form?.querySelector('button[type="submit"]')).not.toBeNull();
      expect(form?.hasAttribute('novalidate')).toBeTrue();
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
      expect(images[0].getAttribute('src')).toContain('images/home/rc-relax.webp');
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
      // Tampoco cambian el asterisco de «obligatorio», el contador, el ejemplo de telefono y
      // «Tote bags», que es el nombre del producto en los dos idiomas.
      const language = new Set([
        environment.contact.whatsappDisplay,
        environment.contact.email,
        '→',
        '*',
        '0 / 500',
        '612 345 678',
        'Tote bags',
      ]);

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

  describe('form', () => {
    const doc = () => TestBed.inject(DOCUMENT);
    const formEl = () => el.querySelector('form') as HTMLFormElement;
    const field = (id: string) => el.querySelector<HTMLInputElement>(`#${id}`) as HTMLInputElement;
    const errorOf = (id: string) =>
      el.querySelector(`#${id}-message[role="alert"]`)?.textContent?.trim() ?? null;

    async function type(id: string, value: string): Promise<void> {
      const control = field(id);
      control.value = value;
      control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input'));
      await fixture.whenStable();
    }
    async function submit(): Promise<void> {
      formEl().dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();
    }
    async function fillValid(): Promise<void> {
      await type('contact-name', 'Ana Pérez');
      await type('contact-email', 'ana@example.com');
      await type('contact-phone', '+34 612 345 678');
      await type('contact-subject', 'custom');
      await type('contact-message', 'Quiero un colgante & una "caja" #1\nGracias 🌿');
    }

    let openSpy: jasmine.Spy;
    beforeEach(() => {
      openSpy = spyOn(doc().defaultView!, 'open').and.returnValue(null);
    });

    it('should offer the five fields, labelled and required, with the closed subjects', () => {
      for (const id of [
        'contact-name',
        'contact-email',
        'contact-phone',
        'contact-subject',
        'contact-message',
      ]) {
        expect(el.querySelector(`label[for="${id}"]`))
          .withContext(id)
          .not.toBeNull();
        expect(field(id).getAttribute('aria-required')).withContext(id).toBe('true');
      }
      expect(field('contact-email').type).toBe('email');
      expect(field('contact-phone').type).toBe('tel');
      expect(field('contact-phone').getAttribute('aria-describedby')).toBe('contact-phone-message');
      expect(el.querySelector('#contact-phone-message')?.textContent).toContain('WhatsApp');
      expect(field('contact-message').getAttribute('maxlength')).toBe('500');
      expect(field('contact-message').getAttribute('rows')).toBe('5');
      const options = Array.from(el.querySelectorAll('#contact-subject option:not([disabled])'));
      expect(options.map((o) => o.getAttribute('value'))).toEqual([
        'general',
        'custom',
        'workshops',
        'totes',
      ]);
      expect(options.map((o) => o.textContent?.trim())).toEqual([
        'Consulta general',
        'Pieza personalizada',
        'Talleres',
        'Tote bags',
      ]);
    });

    it('should show no error before the first submit attempt', async () => {
      await type('contact-email', 'abc');

      expect(el.querySelectorAll('[role="alert"]').length).toBe(0);
    });

    it('should open nothing and explain every empty field on submit', async () => {
      await submit();

      expect(openSpy).not.toHaveBeenCalled();
      expect(errorOf('contact-name')).toBe('Escribe tu nombre.');
      expect(errorOf('contact-email')).toBe('Escribe tu correo electrónico.');
      expect(errorOf('contact-phone')).toBe('Escribe tu teléfono.');
      expect(errorOf('contact-subject')).toBe('Elige un asunto.');
      expect(errorOf('contact-message')).toBe('Escribe tu mensaje.');
      // La region viva existe, pero aun no lleva el panel de envio.
      const region = el.querySelector('[aria-live="polite"]');
      expect(region).not.toBeNull();
      expect(region?.querySelector('a[href^="https://wa.me"]')).toBeNull();
      expect(region?.textContent).not.toContain('Se ha abierto');
    });

    it('should associate each error with its field for assistive technology', async () => {
      await submit();

      for (const id of [
        'contact-name',
        'contact-email',
        'contact-phone',
        'contact-subject',
        'contact-message',
      ]) {
        expect(field(id).getAttribute('aria-invalid')).withContext(id).toBe('true');
        expect(field(id).getAttribute('aria-describedby')).withContext(id).toBe(`${id}-message`);
        expect(el.querySelector(`#${id}-message`)?.getAttribute('role')).toBe('alert');
      }
    });

    it('should reject the phone when it is empty, with its own message', async () => {
      await fillValid();
      await type('contact-phone', '');
      await submit();

      expect(openSpy).not.toHaveBeenCalled();
      expect(errorOf('contact-phone')).toBe('Escribe tu teléfono.');
      expect(errorOf('contact-name')).toBeNull();
    });

    it('should give the malformed email and the malformed phone their own messages', async () => {
      await fillValid();
      await type('contact-email', 'a@b');
      await type('contact-phone', 'abc');
      await submit();

      expect(openSpy).not.toHaveBeenCalled();
      expect(errorOf('contact-email')).toContain('nombre@dominio');
      expect(errorOf('contact-phone')).toContain('9 a 15 cifras');

      await type('contact-phone', '1234');
      expect(errorOf('contact-phone')).toContain('9 a 15 cifras');
    });

    it('should refuse a name that would overflow the link, with the limit in the message', async () => {
      await fillValid();
      await type('contact-name', 'a'.repeat(81));
      await submit();

      expect(openSpy).not.toHaveBeenCalled();
      expect(errorOf('contact-name')).toBe('Es demasiado largo: el máximo son 80 caracteres.');
    });

    /**
     * `Validators.required` solo rechaza la cadena vacia: «   » lo cruzaba y se abria WhatsApp con
     * «Nombre: » y un mensaje en blanco. Se prueba con espacios, con un espacio no separable y con
     * un salto de linea, que `trim()` quita todos.
     */
    it('should treat a name or a message made only of blanks as empty', async () => {
      for (const blank of ['   ', '\u00a0\u00a0', ' \n ']) {
        await fillValid();
        await type('contact-name', blank);
        await type('contact-message', blank);
        await submit();

        expect(errorOf('contact-name'))
          .withContext(JSON.stringify(blank))
          .toBe('Escribe tu nombre.');
        expect(errorOf('contact-message'))
          .withContext(JSON.stringify(blank))
          .toBe('Escribe tu mensaje.');
        expect(openSpy).not.toHaveBeenCalled();
      }
    });

    it('should cap the message at exactly 500 characters, in the field and in the validation', async () => {
      // El campo lo limita para quien escribe...
      expect(field('contact-message').getAttribute('maxlength')).toBe('500');

      // ...y la validacion, para un valor que no pasa por el teclado (pegado o programatico).
      await fillValid();
      await type('contact-message', 'a'.repeat(501));
      await submit();
      expect(openSpy).not.toHaveBeenCalled();
      expect(errorOf('contact-message')).toBe('Es demasiado largo: el máximo son 500 caracteres.');

      await type('contact-message', 'a'.repeat(500));
      await submit();
      expect(openSpy).toHaveBeenCalledTimes(1);
    });

    it('should refuse a subject that is not one of the closed options', async () => {
      await fillValid();
      fixture.componentInstance.setValue('subject', 'hacked');
      await submit();

      expect(openSpy).not.toHaveBeenCalled();
      expect(errorOf('contact-subject')).toBe('Elige un asunto.');
    });

    it('should accept phones written with spaces and an international prefix', async () => {
      await fillValid();
      for (const phone of ['612 345 678', '+34 612 345 678', '612-345-678']) {
        await type('contact-phone', phone);
        await submit();
        expect(errorOf('contact-phone')).withContext(phone).toBeNull();
      }
    });

    it('should clear each error live once the person corrects the field', async () => {
      await submit();
      expect(errorOf('contact-name')).not.toBeNull();

      await type('contact-name', 'Ana');

      expect(errorOf('contact-name')).toBeNull();
      expect(errorOf('contact-email')).not.toBeNull();
    });

    it('should move the focus to the first invalid field, in visual order', async () => {
      await submit();
      expect(doc().activeElement?.id).toBe('contact-name');

      await type('contact-name', 'Ana');
      await type('contact-email', 'ana@example.com');
      await submit();
      expect(doc().activeElement?.id).toBe('contact-phone');

      await type('contact-phone', '612345678');
      await type('contact-subject', 'general');
      await submit();
      expect(doc().activeElement?.id).toBe('contact-message');
    });

    it('should lay name and email side by side at 1280px', async () => {
      const { doc: frame, dispose } = await renderAtDesktop(el.innerHTML);

      try {
        const view = frame.defaultView!;
        const row = frame.querySelector('form .grid') as HTMLElement;
        const [name, email] = Array.from(row.children) as HTMLElement[];

        expect(view.getComputedStyle(row).gridTemplateColumns.split(' ').length).toBe(2);
        expect(view.getComputedStyle(row).columnGap).toBe('24px');
        expect(name.getBoundingClientRect().top).toBe(email.getBoundingClientRect().top);
        expect(email.getBoundingClientRect().left).toBeGreaterThan(
          name.getBoundingClientRect().right,
        );
      } finally {
        dispose();
      }
    });

    it('should stack name and email below the md breakpoint', () => {
      const row = el.querySelector('form .grid') as HTMLElement;
      const [name, email] = Array.from(row.children) as HTMLElement[];

      expect(window.innerWidth).toBeLessThan(768);
      expect(email.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        name.getBoundingClientRect().bottom,
      );
    });

    describe('notice and data line', () => {
      it('should keep the fields, then the notice, then the button, in DOM order', () => {
        const form = formEl();
        const lastField = form.querySelector('app-text-area') as Element;
        const notice = form.querySelector('app-callout') as Element;
        const button = form.querySelector('app-button') as Element;
        const before = Node.DOCUMENT_POSITION_FOLLOWING;

        expect(notice.textContent).toContain('no queda formalizado');
        expect(lastField.compareDocumentPosition(notice) & before).toBeTruthy();
        expect(notice.compareDocumentPosition(button) & before).toBeTruthy();
      });

      /**
       * «Esta web no guarda tus datos» es la afirmacion central del change y se comprobaba solo
       * en espanol: quitarla de `en.json` no rompia nada.
       */
      it('should say that the site keeps nothing in English too', async () => {
        TestBed.inject(TranslocoService).setActiveLang('en');
        await fixture.whenStable();

        const note = Array.from(formEl().querySelectorAll('p')).find((p) =>
          p.textContent?.includes('does not store your details'),
        ) as Element;

        expect(note).toBeTruthy();
        expect(note.textContent).toContain('opens WhatsApp');
      });

      it('should link the privacy policy after the data line, with a 44px target, in es and en', async () => {
        const link = () =>
          formEl().querySelector<HTMLAnchorElement>('a[href="/politica-de-privacidad"]')!;
        const note = Array.from(formEl().querySelectorAll('p')).find((p) =>
          p.textContent?.includes('no guarda tus datos'),
        ) as Element;

        expect(link().textContent?.trim()).toBe('Política de privacidad');
        expect(link().className).toContain('min-h-11');
        expect(link().className).toContain('underline');
        expect(note.textContent).toContain('se abre WhatsApp');
        expect(
          note.compareDocumentPosition(link()) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        TestBed.inject(TranslocoService).setActiveLang('en');
        await fixture.whenStable();

        expect(link().textContent?.trim()).toBe('Privacy policy');
        expect(link().getAttribute('href')).toBe('/politica-de-privacidad');
      });

      it('should say that WhatsApp opens and that the site keeps nothing, after the button', () => {
        const button = formEl().querySelector('app-button') as Element;
        const note = Array.from(formEl().querySelectorAll('p')).find((p) =>
          p.textContent?.includes('no guarda tus datos'),
        ) as Element;

        expect(note.textContent).toContain('se abre WhatsApp');
        expect(
          button.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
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

        await fillValid();
        await submit();

        expect(openSpy).toHaveBeenCalledTimes(1);
        expect(xhrOpen).not.toHaveBeenCalled();
        for (const url of urls) {
          expect(url.startsWith('https://wa.me/')).withContext(url).toBeTrue();
        }
        expect(urls.length).toBe(0);
      });
    });

    describe('submission', () => {
      it('should open WhatsApp in a new tab with the shop number and the five data', async () => {
        await fillValid();
        await submit();

        expect(openSpy).toHaveBeenCalledTimes(1);
        const [url, target, features] = openSpy.calls.mostRecent().args;
        expect(target).toBe('_blank');
        expect(features).toBe('noopener,noreferrer');
        expect(
          url.startsWith(`https://wa.me/${environment.contact.whatsappNumber}?text=`),
        ).toBeTrue();

        const text = decodeURIComponent(url.split('?text=')[1]);
        for (const datum of [
          'Ana Pérez',
          'ana@example.com',
          '+34 612 345 678',
          'Pieza personalizada',
          'Quiero un colgante & una "caja" #1\nGracias 🌿',
        ]) {
          expect(text).withContext(datum).toContain(datum);
        }
      });

      it('should write the draft in the active language', async () => {
        TestBed.inject(TranslocoService).setActiveLang('en');
        await fixture.whenStable();
        await fillValid();
        await submit();

        const text = decodeURIComponent(openSpy.calls.mostRecent().args[0].split('?text=')[1]);
        expect(text).toContain('I am writing from the Sublime website');
        expect(text).toContain('Subject: Custom piece');
      });

      it('should show a polite live panel with a fallback link to the same URL', async () => {
        const region = el.querySelector('[aria-live="polite"]') as HTMLElement;
        expect(region.querySelector('a[href^="https://wa.me"]')).toBeNull();
        expect(region.textContent).not.toContain('Se ha abierto');

        await fillValid();
        await submit();

        const url = openSpy.calls.mostRecent().args[0];
        const link = region.querySelector('a[href^="https://wa.me"]') as HTMLAnchorElement;
        expect(region.textContent).toContain('Hemos intentado abrir WhatsApp');
        expect(region.textContent).toContain('cuando pulses enviar allí');
        expect(link.getAttribute('href')).toBe(url);
        expect(link.textContent).toContain('Abrir WhatsApp de nuevo');
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
        expect(link.querySelector('.sr-only')?.textContent).toContain(
          'se abre en una pestaña nueva',
        );
      });

      it('should keep what the person wrote', async () => {
        await fillValid();
        await submit();

        expect(field('contact-name').value).toBe('Ana Pérez');
        expect(field('contact-email').value).toBe('ana@example.com');
        expect(field('contact-phone').value).toBe('+34 612 345 678');
        expect(field('contact-subject').value).toBe('custom');
        expect(field('contact-message').value).toContain('Quiero un colgante');
      });

      it('should never claim the message was sent, received or delivered, in both languages', async () => {
        // Cubre genero, numero y tiempo («enviada», «enviaron», «ha llegado»): la primera version
        // solo buscaba «enviado» y «consulta enviada» se le escapaba. Los limites de palabra
        // respetan las tildes; «enviar» (la instruccion «pulsa enviar») sigue siendo valido.
        // Es la red secundaria: la principal es la lista blanca de abajo.
        const forbidden =
          /(?<![\p{L}])(enviad[oa]s?|envió|enviaron|recibid[oa]s?|recibió|entregad[oa]s?|entregó|llegad[oa]s?|llegó|llegamos|hecho|listo|gracias|responderemos|sent|received|delivered|arrived|done|thanks?|gone through)(?![\p{L}])/iu;
        await fillValid();
        await submit();
        const region = el.querySelector('[aria-live="polite"]') as HTMLElement;
        const spanish = region.textContent ?? '';
        expect(spanish).toContain('Hemos intentado abrir');

        TestBed.inject(TranslocoService).setActiveLang('en');
        await fixture.whenStable();
        const english = region.textContent ?? '';

        expect(english).toContain('We tried to open');
        expect(spanish).not.toMatch(forbidden);
        expect(english).not.toMatch(forbidden);
      });

      /**
       * Una lista negra siempre deja pasar la proxima forma de decirlo («tu mensaje llego y te
       * responderemos» sobrevivio a la primera, y «gone through» a la segunda). Esta es la
       * principal: el panel solo puede decir **exactamente** esto, y nada mas. Cambiar el texto
       * obliga a cambiar este caso, que es lo que se quiere de la frase mas delicada de la pagina.
       *
       * Y la primera frase no afirma que WhatsApp se abrio: con `noopener`, `open` devuelve
       * siempre `null`, asi que la pagina no puede saberlo (un bloqueador de ventanas lo haria
       * falso). Dice que lo intento y da el enlace por si no se abrio.
       */
      it('should say exactly what the panel may say, and nothing else, in both languages', async () => {
        await fillValid();
        await submit();
        const panel = el.querySelector('[aria-live="polite"] > div') as HTMLElement;

        const read = () => ({
          paragraphs: Array.from(panel.querySelectorAll('p')).map((p) => p.textContent!.trim()),
          link: (panel.querySelector('a')!.textContent ?? '').replace(/\s+/g, ' ').trim(),
        });

        expect(read()).toEqual({
          paragraphs: [
            'Hemos intentado abrir WhatsApp con tu mensaje escrito. Si no se ha abierto, usa el enlace de abajo. Tu consulta nos llega cuando pulses enviar allí.',
          ],
          link: 'Abrir WhatsApp de nuevo (se abre en una pestaña nueva)',
        });

        TestBed.inject(TranslocoService).setActiveLang('en');
        await fixture.whenStable();

        expect(read()).toEqual({
          paragraphs: [
            'We tried to open WhatsApp with your message written. If it did not open, use the link below. Your enquiry reaches us when you press send there.',
          ],
          link: 'Open WhatsApp again (opens in a new tab)',
        });
      });

      it('should not throw when there is no window to open, as on the server', async () => {
        await fillValid();
        Object.defineProperty(doc(), 'defaultView', { value: null, configurable: true });

        try {
          await expectAsync(submit()).toBeResolved();
        } finally {
          delete (doc() as { defaultView?: unknown }).defaultView;
        }
        expect(el.querySelector('[aria-live="polite"] a')).not.toBeNull();
      });
    });
  });
  describe('translations', () => {
    const flatten = (node: object, prefix: string): string[] =>
      Object.entries(node).flatMap(([key, value]) =>
        typeof value === 'object' && value !== null
          ? flatten(value, `${prefix}${key}.`)
          : [`${prefix}${key}`],
      );

    /**
     * Las claves que la pagina usa, por clave completa o por prefijo dinamico
     * (`contact.errors.<campo>Required`, `contact.draft.<etiqueta>`, `contact.subjects.<asunto>`).
     * Es una lista cerrada a proposito: una clave nueva sin uso, o una usada que se borre,
     * rompe este test y obliga a decidir en lugar de dejar texto huerfano.
     */
    const USED = [
      'title',
      'subtitle',
      'legalNotice',
      'whatsapp',
      'emailLink',
      'image_alt',
      'newTab',
      'form.name',
      'form.email',
      'form.phone',
      'form.phoneHint',
      'form.phonePlaceholder',
      'form.subject',
      'form.subjectPlaceholder',
      'form.message',
      'form.submit',
      'subjects.general',
      'subjects.custom',
      'subjects.workshops',
      'subjects.totes',
      'errors.nameRequired',
      'errors.emailRequired',
      'errors.emailInvalid',
      'errors.phoneRequired',
      'errors.phoneInvalid',
      'errors.subjectRequired',
      'errors.messageRequired',
      'errors.tooLong',
      'dataNote',
      'sent.body',
      'sent.again',
      'draft.greeting',
      'draft.name',
      'draft.email',
      'draft.phone',
      'draft.subject',
      'draft.message',
    ].map((key) => `contact.${key}`);

    it('should carry exactly the same contact keys in Spanish and English', () => {
      const spanish = flatten(es.contact, 'contact.').sort();
      const english = flatten(en.contact, 'contact.').sort();

      expect(english).toEqual(spanish);
    });

    it('should have no contact key the page does not use, and use none that is missing', () => {
      expect(flatten(es.contact, 'contact.').sort()).toEqual([...USED].sort());
    });

    it('should translate every used key in both languages, with no empty text', () => {
      const transloco = TestBed.inject(TranslocoService);
      // El ejemplo de telefono y el nombre del producto no cambian de idioma.
      const same = new Set(['contact.form.phonePlaceholder', 'contact.subjects.totes']);

      for (const key of USED) {
        const spanish = transloco.translate(key, {}, 'es');
        const english = transloco.translate(key, {}, 'en');
        expect(spanish.trim()).withContext(key).not.toBe('');
        expect(spanish).withContext(`${key} (es)`).not.toBe(key);
        expect(english).withContext(`${key} (en)`).not.toBe(key);
        if (!same.has(key))
          expect(english).withContext(`${key} igual en es y en`).not.toBe(spanish);
      }
    });

    it('should resolve every error key the form can ask for', () => {
      const transloco = TestBed.inject(TranslocoService);
      const asked = (['name', 'email', 'phone', 'message'] as const).map(
        (field) => `contact.errors.${field}Required`,
      );

      for (const key of asked) {
        expect(flatten(es.contact, 'contact.')).withContext(key).toContain(key);
        expect(transloco.translate(key, {}, 'en'))
          .withContext(key)
          .not.toBe(key);
      }
    });
  });
});
