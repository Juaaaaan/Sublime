import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadioOption } from '../../../models/ui/radio-group.model';
import { RadioCardIcon } from './radio-card-icon';
import { RadioGroup } from './radio-group';

const mockOptions: RadioOption[] = [
  { value: 'uv', label: 'UV Resin' },
  { value: 'epoxy', label: 'Epoxy Resin' },
  { value: 'polyester', label: 'Polyester Resin', disabled: true },
];

const mockOptionsWithDescriptions: RadioOption[] = [
  { value: 'uv', label: 'UV Resin', description: 'Fast curing' },
  { value: 'epoxy', label: 'Epoxy Resin', description: 'Strong finish' },
];

describe('RadioGroup', () => {
  let component: RadioGroup;
  let fixture: ComponentFixture<RadioGroup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioGroup],
    }).compileComponents();

    fixture = TestBed.createComponent(RadioGroup);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Tipo de resina');
    fixture.componentRef.setInput('options', mockOptions);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render label', () => {
    const label = fixture.nativeElement.querySelector('span');
    expect(label.textContent.trim()).toContain('Tipo de resina');
  });

  it('should render all options', () => {
    const inputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    expect(inputs.length).toBe(3);
  });

  it('should emit valueChange when option selected', () => {
    const spy = jasmine.createSpy('valueChange');
    component.valueChange.subscribe(spy);
    const inputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    inputs[0].dispatchEvent(new Event('change'));
    expect(spy).toHaveBeenCalledWith('uv');
  });

  it('should ask for 44px rows in the list variant only when touch is set', () => {
    const rows = () => Array.from(fixture.nativeElement.querySelectorAll('label')) as HTMLElement[];
    expect(rows().some((row) => row.classList.contains('min-h-11'))).toBeFalse();

    fixture.componentRef.setInput('touch', true);
    fixture.detectChanges();

    expect(rows().every((row) => row.classList.contains('min-h-11'))).toBeTrue();
  });

  it('should mark option as checked when value matches', () => {
    fixture.componentRef.setInput('value', 'epoxy');
    fixture.detectChanges();
    const inputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    expect(inputs[1].checked).toBeTrue();
  });

  it('should disable individual option when option.disabled is true', () => {
    const inputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    expect(inputs[2].disabled).toBeTrue();
  });

  it('should disable all options when disabled input is true', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const inputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    inputs.forEach((input: HTMLInputElement) => {
      expect(input.disabled).toBeTrue();
    });
  });

  it('should show required indicator when required', () => {
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    const indicator = fixture.nativeElement.querySelector('[aria-hidden="true"]');
    expect(indicator).toBeTruthy();
  });

  it('should show error message when error is set', () => {
    fixture.componentRef.setInput('error', 'Selecciona un tipo');
    fixture.detectChanges();
    const alert = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alert.textContent.trim()).toBe('Selecciona un tipo');
  });

  it('should render descriptions when provided', () => {
    fixture.componentRef.setInput('options', mockOptionsWithDescriptions);
    fixture.detectChanges();
    const descriptions = fixture.nativeElement.querySelectorAll('.mt-xs');
    expect(descriptions.length).toBe(2);
  });

  it('should apply horizontal layout when orientation is horizontal', () => {
    fixture.componentRef.setInput('orientation', 'horizontal');
    fixture.detectChanges();
    const group = fixture.nativeElement.querySelector('[role="radiogroup"]');
    expect(group.className).toContain('flex-wrap');
  });

  it('should not render label when label is empty', () => {
    fixture.componentRef.setInput('label', '');
    fixture.detectChanges();
    // No se consulta por clase: `text-label-sm` la comparten la descripcion de
    // opcion, el error y la pista, asi que el selector dejaria de identificar a
    // la etiqueta del grupo. La etiqueta es el hermano anterior al radiogroup.
    const group = fixture.nativeElement.querySelector('[role="radiogroup"]');
    expect(group.previousElementSibling).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Tipo de resina');
  });

  it('should not show required indicator when required is false', () => {
    const indicator = fixture.nativeElement.querySelector('[aria-hidden="true"]');
    expect(indicator).toBeNull();
  });

  it('should apply vertical layout by default', () => {
    const group = fixture.nativeElement.querySelector('[role="radiogroup"]');
    expect(group.className).toContain('flex-col');
  });

  it('should show hint when hint is set and no error', () => {
    fixture.componentRef.setInput('hint', 'Elige el tipo de resina');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Elige el tipo de resina');
  });

  // --- Escenario «Deterministic group name» del spec ---

  it('should give the first group the same name in two independent bootstraps', async () => {
    // El escenario del spec es «el mismo `name` en servidor y en cliente». Resetear el
    // TestBed equivale a un bootstrap nuevo: inyector raiz nuevo, mismo orden de
    // instanciacion. Con el contador en el modulo el segundo arranque seguia contando
    // donde lo dejo el primero (prerender de varias rutas en el mismo proceso) y el
    // `name` no coincidia con el del cliente (decision D-7).
    const nameOfFirstGroup = async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({ imports: [RadioGroup] }).compileComponents();
      const bootstrapped = TestBed.createComponent(RadioGroup);
      bootstrapped.componentRef.setInput('options', mockOptions);
      bootstrapped.detectChanges();
      return (bootstrapped.nativeElement.querySelector('input[type="radio"]') as HTMLInputElement)
        .name;
    };

    const onTheServer = await nameOfFirstGroup();
    const onTheClient = await nameOfFirstGroup();

    expect(onTheServer).toMatch(/^radio-group-\d+$/);
    expect(onTheClient).toBe(onTheServer);
  });

  it('should not reuse the same name for two groups alive at once', () => {
    const first = fixture.nativeElement.querySelector('input[type="radio"]') as HTMLInputElement;

    const second = TestBed.createComponent(RadioGroup);
    second.componentRef.setInput('options', mockOptions);
    second.detectChanges();
    const secondName = (
      second.nativeElement.querySelector('input[type="radio"]') as HTMLInputElement
    ).name;

    expect(secondName).toMatch(/^radio-group-\d+$/);
    expect(secondName).not.toBe(first.name);
  });

  it('should keep the rendered name stable across consecutive renders of the same tree', () => {
    const readNames = () =>
      Array.from(
        fixture.nativeElement.querySelectorAll(
          'input[type="radio"]',
        ) as NodeListOf<HTMLInputElement>,
      ).map((input) => input.name);

    const before = readNames();
    fixture.detectChanges();
    fixture.componentRef.setInput('value', 'epoxy');
    fixture.detectChanges();

    expect(readNames()).toEqual(before);
    expect(new Set(before).size).toBe(1);
  });

  it('should let the caller override the group name', () => {
    fixture.componentRef.setInput('name', 'resin-type');
    fixture.detectChanges();
    const inputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    inputs.forEach((input: HTMLInputElement) => expect(input.name).toBe('resin-type'));
  });

  // --- Escenario «Accessible grouping» del spec ---

  it('should expose the options as a group labelled by its own label', () => {
    const group = fixture.nativeElement.querySelector('[role="radiogroup"]');
    const labelledBy = group.getAttribute('aria-labelledby');
    expect(labelledBy).toBeTruthy();
    const labelEl = fixture.nativeElement.querySelector(`#${labelledBy}`);
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent.trim()).toContain('Tipo de resina');
  });

  it('should not reference a label element when there is no label', () => {
    fixture.componentRef.setInput('label', '');
    fixture.detectChanges();
    const group = fixture.nativeElement.querySelector('[role="radiogroup"]');
    expect(group.getAttribute('aria-labelledby')).toBeNull();
  });

  it('should associate the error message with the group and mark it invalid', () => {
    fixture.componentRef.setInput('error', 'Selecciona un tipo');
    fixture.detectChanges();
    const group = fixture.nativeElement.querySelector('[role="radiogroup"]');
    const describedBy = group.getAttribute('aria-describedby');
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.querySelector(`#${describedBy}`).textContent.trim()).toBe(
      'Selecciona un tipo',
    );
  });

  it('should associate the hint with the group when there is no error', () => {
    fixture.componentRef.setInput('hint', 'Elige el tipo de resina');
    fixture.detectChanges();
    const group = fixture.nativeElement.querySelector('[role="radiogroup"]');
    const describedBy = group.getAttribute('aria-describedby');
    expect(group.getAttribute('aria-invalid')).toBeNull();
    expect(fixture.nativeElement.querySelector(`#${describedBy}`).textContent.trim()).toBe(
      'Elige el tipo de resina',
    );
  });

  // --- Escenario «Keyboard selection» del spec ---

  it('should select the next enabled option with ArrowDown and ArrowRight', () => {
    const spy = jasmine.createSpy('valueChange');
    component.valueChange.subscribe(spy);
    fixture.componentRef.setInput('value', 'uv');
    fixture.detectChanges();
    const radios = fixture.nativeElement.querySelectorAll('input[type="radio"]');

    radios[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(spy).toHaveBeenCalledWith('epoxy');

    spy.calls.reset();
    radios[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(spy).toHaveBeenCalledWith('epoxy');
  });

  it('should skip disabled options and wrap around with ArrowUp', () => {
    const spy = jasmine.createSpy('valueChange');
    component.valueChange.subscribe(spy);
    fixture.componentRef.setInput('value', 'uv');
    fixture.detectChanges();
    const radios = fixture.nativeElement.querySelectorAll('input[type="radio"]');

    // «polyester» esta deshabilitada, asi que la anterior a «uv» es «epoxy».
    radios[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(spy).toHaveBeenCalledWith('epoxy');
  });

  it('should move focus to the option selected with the keyboard', () => {
    fixture.componentRef.setInput('value', 'uv');
    fixture.detectChanges();
    const inputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');

    inputs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(inputs[1]);
  });

  it('should select the first enabled option when nothing is selected yet', () => {
    const spy = jasmine.createSpy('valueChange');
    component.valueChange.subscribe(spy);
    const radios = fixture.nativeElement.querySelectorAll('input[type="radio"]');

    radios[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(spy).toHaveBeenCalledWith('uv');

    spy.calls.reset();
    radios[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(spy).toHaveBeenCalledWith('epoxy');
  });

  it('should ignore keys other than the arrows', () => {
    const spy = jasmine.createSpy('valueChange');
    component.valueChange.subscribe(spy);
    const radios = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    radios[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(spy).not.toHaveBeenCalled();
  });

  it('should ignore the arrows when the whole group is disabled', () => {
    const spy = jasmine.createSpy('valueChange');
    component.valueChange.subscribe(spy);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    // Se invoca el manejador directamente: los radios estan deshabilitados, asi que en
    // uso real no reciben el evento y por el DOM no se alcanzaria esta rama.
    component.onKeydown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(spy).not.toHaveBeenCalled();
  });

  it('should ignore the arrows when there are no options', () => {
    const spy = jasmine.createSpy('valueChange');
    component.valueChange.subscribe(spy);
    fixture.componentRef.setInput('options', []);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('input[type="radio"]').length).toBe(0);
    component.onKeydown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(spy).not.toHaveBeenCalled();
  });

  // --- Tokens ---

  it('should style the option label and the group with design tokens', () => {
    const optionLabel = fixture.nativeElement.querySelector(
      'label > span:last-child > span:first-child',
    );
    expect(optionLabel.className).toContain('text-body-sm');
    expect(optionLabel.className).toContain('text-deep-moss');

    const indicator = fixture.nativeElement.querySelector('label > span');
    expect(indicator.className).toContain('border-outline');
    expect(indicator.className).toContain('peer-checked:border-deep-moss');
  });

  // --- Flechas rapidas: el valor vuelve por una senal y no esta pintado entre dos pulsaciones ---

  it('should advance twice with two ArrowRight presses and no change detection in between', () => {
    const emitted: string[] = [];
    component.valueChange.subscribe((v) => emitted.push(v));
    fixture.componentRef.setInput('options', [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
      { value: 'c', label: 'C' },
    ]);
    fixture.componentRef.setInput('value', 'a');
    fixture.detectChanges();
    const radios = fixture.nativeElement.querySelectorAll('input[type="radio"]');

    radios[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );

    expect(emitted).toEqual(['b', 'c']);
  });

  // --- Variante `list` sin cambios ---

  it('should render the list variant exactly as it was before the card variant existed', () => {
    const f = TestBed.createComponent(RadioGroup);
    f.componentRef.setInput('label', 'Tipo');
    f.componentRef.setInput('name', 'fixed');
    f.componentRef.setInput('required', true);
    f.componentRef.setInput('hint', 'Pista');
    f.componentRef.setInput('value', 'epoxy');
    f.componentRef.setInput('options', [
      { value: 'uv', label: 'UV', description: 'Rapida' },
      { value: 'epoxy', label: 'Epoxy' },
      { value: 'poly', label: 'Poly', disabled: true },
    ]);
    f.detectChanges();

    expect(normalise(f.nativeElement.innerHTML)).toBe(LIST_SNAPSHOT);
  });
});

// Instantanea del marcado de `list` tomada ANTES de anadir la variante. Se normalizan los
// comentarios de anclaje de Angular, el atributo de encapsulado y los ids/aria generados.
const LIST_SNAPSHOT =
  '<div class="flex flex-col gap-xs w-full"><span class="text-label-sm font-semibold tracking-label uppercase text-on-surface-variant mb-xs"> Tipo <span aria-hidden="true" class="text-error ml-1">*</span></span><div role="radiogroup" class="flex flex-col gap-sm" aria-required="true"><label class="flex items-start gap-sm cursor-pointer group"><input type="radio" class="sr-only peer" name="fixed" value="uv"><span class="mt-px shrink-0 w-5 h-5 rounded-full border border-outline bg-surface-container-lowest transition-all duration-300 peer-checked:border-deep-moss peer-checked:border-[5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary group-hover:border-deep-moss"></span><span class="flex flex-col"><span class="text-body-sm text-deep-moss transition-colors duration-300"> UV </span><span class="text-label-sm text-on-surface-variant mt-xs"> Rapida </span></span></label><label class="flex items-start gap-sm cursor-pointer group"><input type="radio" class="sr-only peer" name="fixed" value="epoxy"><span class="mt-px shrink-0 w-5 h-5 rounded-full border border-outline bg-surface-container-lowest transition-all duration-300 peer-checked:border-deep-moss peer-checked:border-[5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary group-hover:border-deep-moss"></span><span class="flex flex-col"><span class="text-body-sm text-deep-moss transition-colors duration-300"> Epoxy </span></span></label><label class="flex items-start gap-sm cursor-pointer group opacity-40 pointer-events-none"><input type="radio" class="sr-only peer" name="fixed" value="poly" disabled=""><span class="mt-px shrink-0 w-5 h-5 rounded-full border border-outline bg-surface-container-lowest transition-all duration-300 peer-checked:border-deep-moss peer-checked:border-[5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary group-hover:border-deep-moss"></span><span class="flex flex-col"><span class="text-body-sm text-deep-moss transition-colors duration-300"> Poly </span></span></label></div><span class="text-label-sm text-on-surface-variant">Pista</span></div>';

function normalise(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/ _ngcontent-[\w-]+=""/g, '')
    .replace(/ id="radio-group-\d+(-\w+)?"/g, '')
    .replace(/ aria-labelledby="[^"]*"| aria-describedby="[^"]*"/g, '');
}

@Component({
  selector: 'app-radio-card-host',
  imports: [RadioGroup, RadioCardIcon],
  template: `
    <app-radio-group
      label="Categoria"
      variant="card"
      [options]="options"
      [value]="value"
      (valueChange)="value = $event"
    >
      <ng-template appRadioCardIcon let-option>
        <svg viewBox="0 0 24 24" width="24" height="24" [attr.data-for]="option.value"></svg>
      </ng-template>
    </app-radio-group>
  `,
})
class CardHost {
  options: RadioOption[] = [
    { value: 'a', label: 'Alfa' },
    { value: 'b', label: 'Beta' },
    { value: 'c', label: 'Gamma' },
  ];
  value = 'a';
}

@Component({
  selector: 'app-radio-card-plain-host',
  imports: [RadioGroup],
  template: `<app-radio-group variant="card" [options]="options" />`,
})
class PlainCardHost {
  options: RadioOption[] = [{ value: 'a', label: 'Alfa' }];
}

describe('RadioGroup card variant', () => {
  let fixture: ComponentFixture<CardHost>;
  const el = () => fixture.nativeElement as HTMLElement;
  const radios = () => Array.from(el().querySelectorAll<HTMLInputElement>('input[type="radio"]'));
  const cards = () => Array.from(el().querySelectorAll<HTMLElement>('label > span'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CardHost] }).compileComponents();
    fixture = TestBed.createComponent(CardHost);
    fixture.detectChanges();
  });

  it('should keep every input in the focus order: sr-only, never display:none', () => {
    radios().forEach((radio) => {
      expect(radio.classList).toContain('sr-only');
      expect(radio.classList).not.toContain('hidden');
      expect(getComputedStyle(radio).display).not.toBe('none');
    });
  });

  it('should expose a radiogroup labelled by its label', () => {
    const group = el().querySelector('[role="radiogroup"]')!;
    const labelledBy = group.getAttribute('aria-labelledby')!;

    expect(el().querySelector(`#${labelledBy}`)!.textContent).toContain('Categoria');
  });

  it('should select the option when clicking anywhere on its card', () => {
    cards()[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value).toBe('b');
    expect(radios()[1].checked).toBeTrue();
    expect(radios().filter((r) => r.checked).length).toBe(1);
  });

  it('should move selection and focus with the arrow keys like the list variant', () => {
    radios()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.value).toBe('b');
    expect(document.activeElement).toBe(radios()[1]);
  });

  it('should advance twice with two ArrowRight presses and no change detection in between', () => {
    radios()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );

    expect(fixture.componentInstance.value).toBe('c');
  });

  it('should paint the projected icon as decorative and leave no gap without one', () => {
    const decorative = el().querySelectorAll('label span[aria-hidden="true"]');
    expect(decorative.length).toBe(3);
    expect(decorative[1].querySelector('svg')!.getAttribute('data-for')).toBe('b');

    const plain = TestBed.createComponent(PlainCardHost);
    plain.detectChanges();

    expect(plain.nativeElement.querySelectorAll('[aria-hidden="true"]').length).toBe(0);
    expect(plain.nativeElement.querySelector('svg')).toBeNull();
  });

  it('should border unselected cards with border-outline and add border-primary and ring-1 when checked', () => {
    const card = cards()[0];

    expect(card.classList).toContain('border-outline');
    expect(card.classList).not.toContain('border-outline-variant');
    expect(card.classList).toContain('peer-checked:border-primary');
    expect(card.classList).toContain('peer-checked:ring-1');
    expect(card.classList).toContain('peer-checked:ring-primary');
    expect(card.classList).toContain('forced-colors:peer-checked:border-4');
  });

  it('should lay the cards out in a grid and ignore orientation', () => {
    const group = el().querySelector('[role="radiogroup"]')!;

    expect(group.className).toContain('grid-cols-1');
    expect(group.className).toContain('md:grid-cols-3');
    expect(group.className).not.toContain('flex-col');
  });

  it('should lay the cards out in the number of columns asked for', () => {
    const cards = TestBed.createComponent(RadioGroup);
    cards.componentRef.setInput('variant', 'card');
    const classes = (columns: 2 | 3 | 'compact') => {
      cards.componentRef.setInput('columns', columns);
      cards.detectChanges();
      const group = cards.nativeElement.querySelector('[role="radiogroup"]') as HTMLElement;
      return Array.from(group.classList).sort();
    };

    expect(classes(2)).toEqual(['gap-sm', 'grid', 'grid-cols-2']);
    expect(classes(3)).toEqual(['gap-sm', 'grid', 'grid-cols-1', 'md:grid-cols-3']);
    expect(classes('compact')).toEqual(['gap-sm', 'grid', 'grid-cols-2', 'sm:grid-cols-3']);
  });

  it('should measure at least 44px both ways in a 390px viewport', async () => {
    const iframe = document.createElement('iframe');
    iframe.style.width = '390px';
    iframe.style.height = '900px';
    document.body.appendChild(iframe);
    try {
      const doc = iframe.contentDocument!;
      const pending: Promise<void>[] = [];
      document.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
        const copy = node.cloneNode(true) as HTMLElement;
        if (copy.tagName === 'LINK') {
          pending.push(new Promise((resolve) => (copy.onload = copy.onerror = () => resolve())));
        }
        doc.head.appendChild(copy);
      });
      await Promise.all(pending);
      doc.body.appendChild(el());

      const measured = Array.from(doc.querySelectorAll<HTMLElement>('label > span')).map((c) =>
        c.getBoundingClientRect(),
      );
      expect(measured.length).toBe(3);
      measured.forEach((rect) => {
        expect(rect.width).toBeGreaterThanOrEqual(44);
        expect(rect.height).toBeGreaterThanOrEqual(44);
      });
      // En 390px la rejilla es de una columna: las tarjetas se apilan.
      expect(measured[1].top).toBeGreaterThan(measured[0].bottom - 1);
    } finally {
      iframe.remove();
    }
  });
});

@Component({
  selector: 'app-radio-swatch-host',
  imports: [RadioGroup],
  template: `
    <app-radio-group
      label="Color"
      variant="swatch"
      [options]="options"
      [value]="value"
      (valueChange)="value = $event"
    />
  `,
})
class SwatchHost {
  options: RadioOption[] = [
    { value: 'clear', label: 'Transparente', swatchClass: 'bg-surface-container-lowest' },
    { value: 'a', label: 'Alfa', description: 'Alpha', group: 'Verdes', swatchClass: 'bg-primary' },
    { value: 'b', label: 'Beta', group: 'Verdes', swatchClass: 'bg-secondary' },
    { value: 'c', label: 'Gamma', group: 'Rosas' },
  ];
  value = 'clear';
}

describe('RadioGroup swatch variant', () => {
  let fixture: ComponentFixture<SwatchHost>;
  const el = () => fixture.nativeElement as HTMLElement;
  const radios = () => Array.from(el().querySelectorAll<HTMLInputElement>('input[type="radio"]'));
  const tiles = () => Array.from(el().querySelectorAll<HTMLElement>('label > span'));
  const press = (key: string) => {
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true }),
    );
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SwatchHost] }).compileComponents();
    fixture = TestBed.createComponent(SwatchHost);
    fixture.detectChanges();
  });

  it('should be one radio group, with named blocks for the consecutive group names', () => {
    expect(el().querySelectorAll('[role="radiogroup"]').length).toBe(1);
    expect(new Set(radios().map((r) => r.name)).size).toBe(1);

    const blocks = Array.from(el().querySelectorAll('[role="group"]'));
    const names = blocks.map((block) =>
      el()
        .querySelector(`#${block.getAttribute('aria-labelledby')}`)!
        .textContent!.trim(),
    );
    expect(names).toEqual(['Verdes', 'Rosas']);
    expect(blocks.map((block) => block.querySelectorAll('input').length)).toEqual([2, 1]);
  });

  it('should name each option in text and keep the sample decorative, with a 3:1 border', () => {
    const [clear, alfa] = tiles();
    expect(alfa.textContent).toContain('Alfa');
    expect(alfa.textContent).toContain('Alpha');

    for (const tile of tiles()) {
      const sample = tile.querySelector('[aria-hidden="true"]')!;
      expect(sample.textContent).toBe('');
      expect(sample.classList).toContain('border-outline');
      expect(tile.classList).toContain('border-outline');
      expect(tile.classList).toContain('peer-checked:ring-1');
      expect(tile.classList).toContain('forced-colors:peer-checked:border-4');
      expect(sample.classList).toContain('forced-color-adjust-none');
    }
    expect(clear.querySelector('[aria-hidden="true"]')!.classList).toContain(
      'bg-surface-container-lowest',
    );
    expect(alfa.querySelector('[aria-hidden="true"]')!.classList).toContain('bg-primary');
  });

  it('should keep every radio focusable and make each tile at least 44px both ways', () => {
    radios().forEach((radio) => expect(getComputedStyle(radio).display).not.toBe('none'));
    for (const tile of tiles()) {
      const rect = tile.getBoundingClientRect();
      expect(rect.width).toBeGreaterThanOrEqual(44);
      expect(rect.height).toBeGreaterThanOrEqual(44);
    }
  });

  it('should move through the blocks with the arrows and wrap around', () => {
    radios()[0].focus();
    press('ArrowRight');
    press('ArrowDown');
    press('ArrowRight');
    expect(fixture.componentInstance.value).toBe('c');
    expect(document.activeElement).toBe(radios()[3]);

    press('ArrowRight');
    expect(fixture.componentInstance.value).toBe('clear');
    expect(document.activeElement).toBe(radios()[0]);
  });

  it('should select when the tile is clicked', () => {
    tiles()[2].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value).toBe('b');
    expect(radios()[2].checked).toBeTrue();
  });

  it('should disable every tile with the group', () => {
    const swatches = TestBed.createComponent(RadioGroup);
    swatches.componentRef.setInput('variant', 'swatch');
    swatches.componentRef.setInput('options', fixture.componentInstance.options);
    swatches.componentRef.setInput('disabled', true);
    swatches.detectChanges();

    const inputs = Array.from<HTMLInputElement>(
      swatches.nativeElement.querySelectorAll('input[type="radio"]'),
    );
    expect(inputs.every((input) => input.disabled)).toBeTrue();
  });
});
