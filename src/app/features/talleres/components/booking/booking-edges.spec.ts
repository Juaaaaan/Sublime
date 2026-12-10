import { DOCUMENT } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { Talleres } from '../../talleres';
import { WorkshopBooking } from './booking';

/**
 * Casos limite del formulario que `booking.spec.ts` no recorre: topes exactos, entradas de
 * personas raras, el mensaje mas largo posible y el panel tras editar cualquier tipo de campo.
 */
describe('WorkshopBooking edge cases', () => {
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

  const booking = () =>
    fixture.debugElement.query(By.directive(WorkshopBooking)).componentInstance as WorkshopBooking;
  const form = () => el.querySelector('#reserva form') as HTMLFormElement;
  const errorOf = (id: string) =>
    el.querySelector(`#${id}-message[role="alert"]`)?.textContent?.trim() ?? null;

  async function fillValid(): Promise<void> {
    const b = booking();
    b.setValue('workshop', 'wire');
    b.setValue('mode', 'home');
    b.setValue('people', '6');
    b.setValue('name', 'Ana');
    b.setValue('notes', '');
    await fixture.whenStable();
  }
  async function submit(): Promise<void> {
    form().dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  describe('number of people', () => {
    const rejected = ['', ' ', '+5', '1e1', '5,5', '٣', '99999999999999999999', '-0', '0.0'];
    for (const bad of rejected) {
      it(`should not send with ${JSON.stringify(bad)} people`, async () => {
        await fillValid();
        booking().setValue('people', bad);
        await submit();
        expect(openSpy).not.toHaveBeenCalled();
        expect(errorOf('workshop-field-people')).not.toBeNull();
      });
    }

    it('should trim the people before it goes into the message', async () => {
      await fillValid();
      booking().setValue('people', ' 12 ');
      await submit();
      expect(openSpy).toHaveBeenCalledTimes(1);
      expect(decodeURIComponent(String(openSpy.calls.mostRecent().args[0]))).toContain(
        'Personas: 12\n',
      );
    });
  });

  describe('length limits', () => {
    it('should accept a name of exactly 80 characters and reject 81', async () => {
      await fillValid();
      booking().setValue('name', 'n'.repeat(80));
      await submit();
      expect(openSpy).toHaveBeenCalledTimes(1);
      booking().setValue('name', 'n'.repeat(81));
      await submit();
      expect(openSpy).toHaveBeenCalledTimes(1);
      expect(errorOf('workshop-field-name')).toContain('80');
    });

    it('should accept free text of exactly 500 characters and reject 501 with a message', async () => {
      await fillValid();
      booking().setValue('notes', 'a'.repeat(500));
      await submit();
      expect(openSpy).toHaveBeenCalledTimes(1);
      booking().setValue('notes', 'a'.repeat(501));
      await submit();
      expect(openSpy).toHaveBeenCalledTimes(1);
      expect(errorOf('workshop-field-notes')).toContain('500');
    });

    it('should keep the worst-case link well under 8000 characters', async () => {
      await fillValid();
      booking().setValue('name', 'ñ'.repeat(80));
      booking().setValue('notes', '&#?\né'.repeat(100));
      await submit();
      const url = String(openSpy.calls.mostRecent().args[0]);
      expect(url.startsWith('https://wa.me/')).toBeTrue();
      expect(url.length).toBeLessThan(8000);
      expect(decodeURIComponent(url.split('?text=')[1])).toContain('&#?\né'.repeat(100));
    });
  });

  describe('the panel after sending', () => {
    const panelLink = () =>
      el.querySelector('#reserva [aria-live="polite"] a[href^="https://wa.me"]');

    it('should link to exactly the URL that was opened', async () => {
      await fillValid();
      await submit();
      expect(panelLink()?.getAttribute('href')).toBe(String(openSpy.calls.mostRecent().args[0]));
    });

    const edits = {
      workshop: 'totes',
      mode: 'studio',
      people: '7',
      name: 'Otra persona',
      notes: 'x',
    } as const;
    for (const field of Object.keys(edits) as (keyof typeof edits)[]) {
      it(`should drop the panel when ${field} changes`, async () => {
        await fillValid();
        await submit();
        expect(panelLink()).not.toBeNull();
        booking().setValue(field, edits[field]);
        await fixture.whenStable();
        expect(panelLink()).toBeNull();
      });
    }

    it('should drop the panel when a card preselects another workshop', async () => {
      await fillValid();
      await submit();
      booking().preselect({ workshop: 'totes' });
      await fixture.whenStable();
      expect(panelLink()).toBeNull();
    });
  });
});
