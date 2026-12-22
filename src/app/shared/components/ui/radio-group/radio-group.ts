import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  ElementRef,
  inject,
  input,
  output,
  viewChildren,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { UiIdService } from '../../../../core/services/ui-id/ui-id.service';
import { RadioOption } from '../../../models/ui/radio-group.model';
import {
  RADIO_GROUP_CARD_COLUMNS,
  RADIO_GROUP_NEXT_KEYS,
  RADIO_GROUP_PREVIOUS_KEYS,
  RadioGroupColumns,
  RadioGroupOrientation,
  RadioGroupVariant,
} from '../../../consts/components/radio-group/radio-group.const';
import { RadioCardIcon } from './radio-card-icon';

/** Opcion resuelta para la plantilla. */
interface RenderOption {
  option: RadioOption;
  disabled: boolean;
  selected: boolean;
}

@Component({
  selector: 'app-radio-group',
  imports: [NgTemplateOutlet],
  templateUrl: './radio-group.html',
  styleUrl: './radio-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioGroup {
  /**
   * `name` por defecto del grupo. Lo genera un servicio del inyector y no un contador de
   * modulo: el inyector se recrea en cada bootstrap, asi que el identificador es el mismo
   * en el prerender y en la hidratacion aunque se rendericen varias rutas seguidas en el
   * mismo proceso (decision D-7).
   */
  private readonly uid = inject(UiIdService).next('radio-group');

  label = input<string>('');
  options = input<RadioOption[]>([]);
  value = input<string>('');
  error = input<string>('');
  hint = input<string>('');
  orientation = input<RadioGroupOrientation>('vertical');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  name = input<string>(this.uid);
  /** `card` y `swatch` ignoran `orientation`: la rejilla la pone la propia variante. */
  variant = input<RadioGroupVariant>('list');
  /** Variante `list`: cada opcion mide al menos 44px (objetivo tactil). */
  touch = input<boolean>(false);
  /** Variante `card`: columnas de la rejilla. */
  columns = input<RadioGroupColumns>(3);

  /** Plantilla de icono proyectada por quien usa el grupo (solo la variante `card` la pinta). */
  readonly iconTemplate = contentChild(RadioCardIcon);

  valueChange = output<string>();

  /** Id del texto de la etiqueta, para asociarlo al grupo con `aria-labelledby`. */
  readonly labelId = `${this.uid}-label`;
  /** Id del mensaje de error o de la pista, para `aria-describedby`. */
  readonly descriptionId = `${this.uid}-description`;

  private readonly radioInputs = viewChildren<ElementRef<HTMLInputElement>>('radioInput');

  readonly groupClasses = computed(() => {
    if (this.variant() === 'card') return `grid ${RADIO_GROUP_CARD_COLUMNS[this.columns()]} gap-sm`;
    if (this.variant() === 'swatch') return 'flex flex-col gap-md';
    return this.orientation() === 'horizontal' ? 'flex flex-wrap gap-md' : 'flex flex-col gap-sm';
  });

  /**
   * Las opciones ya resueltas para la plantilla: `disabled` y `selected` se derivan aqui
   * con `computed()` y no con metodos llamados desde el marcado, que se reevaluarian en
   * cada ciclo de deteccion.
   */
  readonly renderOptions = computed<RenderOption[]>(() =>
    this.options().map((option) => ({
      option,
      disabled: this.disabled() || (option.disabled ?? false),
      selected: this.value() === option.value,
    })),
  );

  /** Variante `swatch`: las opciones en bloques consecutivos con el mismo `group`. */
  readonly sections = computed(() => {
    const sections: { group: string; entries: RenderOption[] }[] = [];
    for (const entry of this.renderOptions()) {
      const group = entry.option.group ?? '';
      const last = sections.at(-1);
      if (last?.group === group) last.entries.push(entry);
      else sections.push({ group, entries: [entry] });
    }
    return sections;
  });

  /** Opciones navegables por teclado: las deshabilitadas se saltan, como un grupo nativo. */
  private readonly enabledOptions = computed(() =>
    this.renderOptions()
      .filter((entry) => !entry.disabled)
      .map((entry) => entry.option),
  );

  /**
   * Ultima seleccion hecha con flechas, mientras `value()` aun no la refleja. El valor vuelve
   * por un `input()` y no se actualiza hasta el siguiente ciclo de deteccion: dos flechas
   * rapidas partian las dos del mismo radio. Solo vale mientras `value()` siga siendo `from` y la
   * pulsacion venga del radio al que se movio el foco.
   */
  private pending: { from: string; to: string } | null = null;

  onChange(value: string): void {
    this.pending = null;
    this.valueChange.emit(value);
  }

  /**
   * Seleccion con las flechas del teclado. Los radios nativos ya lo hacen por su cuenta,
   * pero estan en `sr-only` dentro de un `role="radiogroup"` propio, asi que el movimiento
   * se implementa aqui para que el foco y el valor emitido sean los mismos en los dos casos.
   */
  onKeydown(event: KeyboardEvent): void {
    const forward = RADIO_GROUP_NEXT_KEYS.includes(event.key);
    const backward = RADIO_GROUP_PREVIOUS_KEYS.includes(event.key);
    if (!forward && !backward) return;

    const options = this.enabledOptions();
    if (this.disabled() || options.length === 0) return;

    event.preventDefault();

    const shown = this.value();
    // Solo se fia de la seleccion pendiente si el evento viene del radio al que se movio el foco.
    const target = (event.target as HTMLInputElement | null)?.value;
    const usePending = this.pending?.from === shown && this.pending.to === target;
    const from = usePending ? this.pending!.to : shown;
    const current = options.findIndex((option) => option.value === from);
    const next =
      current === -1
        ? options[forward ? 0 : options.length - 1]
        : options[(current + (forward ? 1 : -1) + options.length) % options.length];

    this.pending = { from: shown, to: next.value };
    this.valueChange.emit(next.value);
    this.focusOption(next.value);
  }

  private focusOption(optionValue: string): void {
    const index = this.options().findIndex((option) => option.value === optionValue);
    this.radioInputs()[index]?.nativeElement.focus();
  }
}
