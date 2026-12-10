import { DOCUMENT } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { environment } from '../../../../../environments/environment';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { Talleres } from '../../talleres';
import { WorkshopBooking } from './booking';

describe('WorkshopBooking, inside the page', () => {
  let fixture: ComponentFixture<Talleres>;
  let el: HTMLElement;
  let openSpy: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Talleres, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(Talleres);
    el = fixture.nativeElement;
    document.body.appendChild(el);
    openSpy = spyOn(TestBed.inject(DOCUMENT).defaultView!, 'open').and.returnValue(null);
    await fixture.whenStable();
  });

  afterEach(() => el.remove());

  const form = () => el.querySelector('#reserva form') as HTMLFormElement;
  const field = <T extends HTMLElement>(id: string) => el.querySelector(`#${id}`) as T;
  const select = (id: string) => field<HTMLSelectElement>(id);
  const live = () => el.querySelector('#reserva [aria-live="polite"]') as HTMLElement;
  const booking = () =>
    fixture.debugElement.query(By.directive(WorkshopBooking)).componentInstance as WorkshopBooking;

  async function choose(id: string, value: string): Promise<void> {
    const control = select(id);
    control.value = value;
    control.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }
  async function type(id: string, value: string): Promise<void> {
    const control = field<HTMLInputElement>(id);
    control.value = value;
    control.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }
  async function fillValid(): Promise<void> {
    await choose('workshop-field-workshop', 'wire');
    await choose('workshop-field-mode', 'home');
    await type('workshop-field-people', '6');
    await type('workshop-field-name', 'Ana & Pepe #1');
    await type('workshop-field-notes', 'Línea 1\nLínea 2');
  }
  async function submit(): Promise<void> {
    form().dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }
  const errorOf = (id: string) =>
    el.querySelector(`#${id}-message[role="alert"]`)?.textContent?.trim() ?? null;
  const urlOfLastOpen = () => String(openSpy.calls.mostRecent().args[0]);
  const textOfLastOpen = () => decodeURIComponent(urlOfLastOpen().split('?text=')[1]);

  describe('direct links (4.1)', () => {
    const links = () => Array.from(el.querySelectorAll<HTMLAnchorElement>('#reserva ul a'));

    it('should have a section labelled by its h2, with the id the cards scroll to', () => {
      const section = el.querySelector('#reserva')!;
      expect(section.getAttribute('aria-labelledby')).toBe(section.querySelector('h2')!.id);
      expect(section.className).toContain('scroll-mt-header');
    });

    it('should take both hrefs from the shop configuration', () => {
      const [whatsapp, mail] = links();
      expect(
        whatsapp.href.startsWith(`https://wa.me/${environment.contact.whatsappNumber}?text=`),
      ).toBeTrue();
      expect(mail.getAttribute('href')).toBe(`mailto:${environment.contact.email}`);
    });

    it('should use no contact detail that exists only in the design', () => {
      for (const a of Array.from(el.querySelectorAll('a'))) {
        const href = a.getAttribute('href') ?? '';
        expect(href).not.toContain('hello@sublimecraftart.com');
        expect(href).not.toContain('hola@sublimecraftart.com');
        expect(href).not.toMatch(/wa\.me\/(#|\?|$)/);
      }
    });

    it('should open the WhatsApp link safely in a new tab and say so to assistive technology', () => {
      const [whatsapp] = links();
      expect(whatsapp.target).toBe('_blank');
      expect(whatsapp.rel).toBe('noopener noreferrer');
      expect(whatsapp.querySelector('.sr-only')?.textContent).toContain('pestaña nueva');
    });

    it('should draw the focus ring in white, because the section is dark', () => {
      for (const a of links()) {
        expect(a.className).toContain('focus-visible:outline-on-primary');
        expect(a.className).not.toContain('outline-primary ');
      }
    });

    it('should name each link with its visible text (SC 2.5.3)', () => {
      for (const a of links()) {
        const visible = a.querySelector('span:not(.sr-only)')!.textContent!.trim();
        expect(a.textContent).toContain(visible);
      }
    });

    it('should promise no response time', () => {
      const panel = el.querySelector('#reserva .lg\\:col-span-7')!.textContent!;
      expect(panel).not.toMatch(/\b24\b|horas|hours/i);
    });

    it('should write the direct greeting in the active language', async () => {
      const greeting = () => decodeURIComponent(links()[0].href.split('?text=')[1]);
      expect(greeting()).toBe('Hola, me gustaría información sobre los talleres');
      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();
      expect(greeting()).toBe('Hello, I would like some information about the workshops');
    });
  });

  describe('fields and validation (4.2)', () => {
    it('should label every field and mark the required ones for assistive technology', () => {
      for (const id of ['workshop', 'mode', 'people', 'name']) {
        const control = field(`workshop-field-${id}`);
        expect(el.querySelector(`label[for="workshop-field-${id}"]`)).toBeTruthy();
        expect(
          control.getAttribute('aria-required') ?? (control as HTMLSelectElement).required,
        ).toBeTruthy();
      }
      expect(field('workshop-field-notes').hasAttribute('required')).toBeFalse();
    });

    it('should ask for no email, required or not', () => {
      expect(form().querySelector('input[type="email"]')).toBeNull();
      expect(form().textContent?.toLowerCase()).not.toMatch(/email|correo/);
    });

    it('should derive the workshop dropdown from the constant, plus the custom option', () => {
      const options = Array.from(select('workshop-field-workshop').options).map((o) => o.value);
      expect(options).toEqual(['', 'wire', 'uv-resin', 'totes', 'custom']);
    });

    it('should show no error before the first attempt, then one per invalid field, with focus on the first', async () => {
      expect(el.querySelectorAll('#reserva [role="alert"]').length).toBe(0);
      await submit();
      expect(openSpy).not.toHaveBeenCalled();
      expect(errorOf('workshop-field-workshop')).toBe('Elige un taller.');
      expect(errorOf('workshop-field-mode')).toBe('Elige una modalidad.');
      expect(errorOf('workshop-field-people')).toBe('Indica el número de personas.');
      expect(errorOf('workshop-field-name')).toBe('Escribe tu nombre.');
      expect(errorOf('workshop-field-notes')).toBeNull();
      expect(document.activeElement?.id).toBe('workshop-field-workshop');
    });

    it('should reject a name made only of blanks', async () => {
      await fillValid();
      await type('workshop-field-name', '   ');
      await submit();
      expect(openSpy).not.toHaveBeenCalled();
      expect(errorOf('workshop-field-name')).toBe('Escribe tu nombre.');
      expect(document.activeElement?.id).toBe('workshop-field-name');
    });

    for (const bad of ['0', '-1', '1.5', '100']) {
      it(`should reject ${bad} people with the range in the message`, async () => {
        await fillValid();
        booking().setValue('people', bad);
        await submit();
        expect(openSpy).not.toHaveBeenCalled();
        await fixture.whenStable();
        expect(errorOf('workshop-field-people')).toBe('Escribe un número entero entre 1 y 99.');
      });
    }

    it('should accept 1 and 99 people', async () => {
      await fillValid();
      for (const ok of ['1', '99']) {
        booking().setValue('people', ok);
        await submit();
      }
      expect(openSpy).toHaveBeenCalledTimes(2);
    });

    it('should refuse a workshop that is not in the list', async () => {
      await fillValid();
      booking().setValue('workshop', 'hacked');
      await submit();
      expect(openSpy).not.toHaveBeenCalled();
      expect(errorOf('workshop-field-workshop')).toBe('Elige un taller.');
    });

    it('should cap the name and the free text, and say so when the name is too long', async () => {
      expect(field('workshop-field-notes').getAttribute('maxlength')).toBe('500');
      await fillValid();
      booking().setValue('name', 'x'.repeat(81));
      await submit();
      expect(errorOf('workshop-field-name')).toContain('80');
    });

    it('should clear an error live once the person corrects the field', async () => {
      await submit();
      await choose('workshop-field-workshop', 'totes');
      expect(errorOf('workshop-field-workshop')).toBeNull();
    });

    it('should keep the notice, then the button, then the data line, in DOM order', () => {
      const callout = form().querySelector('app-callout') as Element;
      const button = form().querySelector('app-button') as Element;
      const note = live().querySelector('p') as Element;
      expect(callout.textContent).toContain('no reserva plaza');
      expect(
        callout.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(button.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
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
      spyOn(window, 'fetch').and.callFake((input) => {
        urls.push(String(input));
        return Promise.resolve(new Response());
      });
      const xhrOpen = spyOn(XMLHttpRequest.prototype, 'open');
      spyOn(navigator, 'sendBeacon').and.callFake((url) => {
        urls.push(String(url));
        return true;
      });
      await fillValid();
      await submit();
      expect(openSpy).toHaveBeenCalledTimes(1);
      expect(xhrOpen).not.toHaveBeenCalled();
      expect(urls.length).toBe(0);
      expect(
        urlOfLastOpen().startsWith(`https://wa.me/${environment.contact.whatsappNumber}?text=`),
      ).toBeTrue();
    });

    it('should open the message with the five data, safely encoded, in the active language', async () => {
      await fillValid();
      await submit();
      const text = textOfLastOpen();
      expect(openSpy.calls.mostRecent().args.slice(1)).toEqual(['_blank', 'noopener,noreferrer']);
      expect(text).toContain('Taller: Alambrismo y joyería');
      expect(text).toContain('Modalidad: A domicilio');
      expect(text).toContain('Personas: 6');
      expect(text).toContain('Nombre: Ana & Pepe #1');
      expect(text).toContain('Línea 1\nLínea 2');

      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();
      await submit();
      expect(textOfLastOpen()).toContain('Workshop: Wire work and jewellery');
      expect(textOfLastOpen()).toContain('Format: At your home');
    });

    it('should not throw when there is no window to open, as on the server', async () => {
      await fillValid();
      const doc = TestBed.inject(DOCUMENT);
      Object.defineProperty(doc, 'defaultView', { value: null, configurable: true });
      try {
        await expectAsync(submit()).toBeResolved();
      } finally {
        delete (doc as { defaultView?: unknown }).defaultView;
      }
      expect(live().querySelector('a[href^="https://wa.me"]')).not.toBeNull();
    });
  });

  describe('after sending (4.3)', () => {
    it('should keep the live region in the DOM from the start, with the panel only after sending', async () => {
      expect(live()).not.toBeNull();
      expect(live().querySelector('a[href^="https://wa.me"]')).toBeNull();
      await fillValid();
      await submit();
      const link = live().querySelector('a[href^="https://wa.me"]') as HTMLAnchorElement;
      expect(link.href).toBe(urlOfLastOpen());
      expect(link.rel).toBe('noopener noreferrer');
      expect(live().textContent).toContain('Hemos intentado abrir WhatsApp');
    });

    it('should keep what the person wrote and not move the focus', async () => {
      await fillValid();
      field('workshop-field-name').focus();
      await submit();
      expect(select('workshop-field-workshop').value).toBe('wire');
      expect(field<HTMLInputElement>('workshop-field-name').value).toBe('Ana & Pepe #1');
      expect(document.activeElement?.id).toBe('workshop-field-name');
    });

    it('should drop the panel when a field changes, so the link never points at an old draft', async () => {
      await fillValid();
      await submit();
      await type('workshop-field-name', 'Otra persona');
      expect(live().querySelector('a[href^="https://wa.me"]')).toBeNull();
    });

    it('should never claim that anything was sent, received, delivered, booked or confirmed', async () => {
      const forbidden =
        /(?<![\p{L}])(enviad[oa]s?|recibid[oa]s?|entregad[oa]s?|reservad[oa]s?|confirmad[oa]s?|gracias|sent|received|delivered|booked|confirmed|thank\w*)(?![\p{L}])/iu;
      await fillValid();
      await submit();
      const visible = () =>
        `${live().textContent} ${el.querySelector('#reserva form')!.textContent}`;
      const spanish = visible();
      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();
      const english = visible();
      expect(spanish).toContain('Hemos intentado');
      expect(english).toContain('We tried to open');
      expect(spanish).not.toMatch(forbidden);
      expect(english).not.toMatch(forbidden);
      expect(el.textContent).not.toContain('Hemos recibido tu consulta');
    });
  });

  describe('booking from a card (4.4)', () => {
    const cardButtons = () => Array.from(el.querySelectorAll<HTMLButtonElement>('article button'));

    for (const [index, id] of ['wire', 'uv-resin', 'totes'].entries()) {
      it(`should preselect ${id} and move the focus to the workshop dropdown`, async () => {
        cardButtons()[index].click();
        await fixture.whenStable();
        expect(select('workshop-field-workshop').value).toBe(id);
        expect(document.activeElement?.id).toBe('workshop-field-workshop');
      });
    }

    it('should preselect the custom experience at home from the band', async () => {
      el.querySelector<HTMLButtonElement>('app-home-band button')!.click();
      await fixture.whenStable();
      expect(select('workshop-field-workshop').value).toBe('custom');
      expect(select('workshop-field-mode').value).toBe('home');
      expect(document.activeElement?.id).toBe('workshop-field-workshop');
    });

    it('should keep the other fields when preselecting', async () => {
      await type('workshop-field-name', 'Ana');
      cardButtons()[0].click();
      await fixture.whenStable();
      expect(field<HTMLInputElement>('workshop-field-name').value).toBe('Ana');
    });

    it('should not throw when there is no document focus target', () => {
      const doc = TestBed.inject(DOCUMENT);
      spyOn(doc, 'getElementById').and.returnValue(null);
      expect(() => cardButtons()[1].click()).not.toThrow();
    });
  });
});
