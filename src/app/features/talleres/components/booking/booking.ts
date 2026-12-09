import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { environment } from '../../../../../environments/environment';
import { ButtonComponent } from '../../../../shared/components/ui/button/button';
import { Callout } from '../../../../shared/components/ui/callout/callout';
import { InputComponent } from '../../../../shared/components/ui/input/input';
import { Select } from '../../../../shared/components/ui/select/select';
import { TextArea } from '../../../../shared/components/ui/text-area/text-area';
import { SelectOption } from '../../../../shared/models/ui/select.model';
import { buildWhatsAppUrl } from '../../../../shared/utils/whatsapp/whatsapp-url';
import { requiredTrimmed } from '../../../../shared/validators/required-trimmed';
import {
  buildWorkshopOptionKeys,
  CUSTOM_WORKSHOP_KEY,
  oneOf,
  peopleValidator,
  WORKSHOP_FIELD_IDS,
  WORKSHOP_FIELD_ORDER,
  WORKSHOP_MAX_LENGTH,
  WORKSHOP_MODE_KEYS,
  WORKSHOP_PEOPLE_RANGE,
  WorkshopField,
} from '../../consts/workshop-form.const';
import { WORKSHOPS } from '../../consts/workshops.const';
import { composeWorkshopMessage } from '../../utils/workshop-message';
import { WorkshopIcon } from '../workshop-icon/workshop-icon';
import { PRIVACY_LINK_CLASS } from '../../../legal/consts/legal.const';

const WORKSHOP_KEYS = buildWorkshopOptionKeys(WORKSHOPS);

@Component({
  selector: 'app-workshop-booking',
  imports: [
    RouterLink,
    TranslocoDirective,
    ReactiveFormsModule,
    ButtonComponent,
    Callout,
    InputComponent,
    Select,
    TextArea,
    WorkshopIcon,
  ],
  templateUrl: './booking.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mt-xl block' },
})
export class WorkshopBooking {
  protected readonly privacyLinkClass = PRIVACY_LINK_CLASS;

  private readonly doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly transloco = inject(TranslocoService);

  readonly ids = WORKSHOP_FIELD_IDS;
  readonly max = WORKSHOP_MAX_LENGTH;
  readonly range = WORKSHOP_PEOPLE_RANGE;

  readonly whatsappNumber = environment.contact.whatsappNumber;
  readonly mailtoUrl = `mailto:${environment.contact.email}`;

  readonly form = inject(FormBuilder).nonNullable.group({
    workshop: ['', [Validators.required, oneOf(WORKSHOP_KEYS, 'workshop')]],
    mode: ['', [Validators.required, oneOf(WORKSHOP_MODE_KEYS, 'mode')]],
    people: ['', [requiredTrimmed, peopleValidator]],
    name: ['', [requiredTrimmed, Validators.maxLength(WORKSHOP_MAX_LENGTH.name)]],
    notes: ['', [Validators.maxLength(WORKSHOP_MAX_LENGTH.notes)]],
  });

  /** Los primitivos no tienen `ControlValueAccessor`: el valor llega a ellos por esta senal. */
  readonly values = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  /**
   * Los primitivos no emiten perdida de foco, asi que no hay «tocado»: los errores aparecen
   * tras el primer intento de envio y desde entonces se corrigen en vivo.
   */
  readonly submitted = signal(false);

  /** URL de la conversacion abierta; mientras sea `null` no hay panel. */
  readonly draftUrl = signal<string | null>(null);

  /**
   * Solo sirve para que las etiquetas se recalculen cuando llegan las traducciones o cambia el
   * idioma: el texto se lee con `translate`, que devuelve la clave si todavia no esta.
   */
  private readonly translationsReady = toSignal(
    this.transloco.selectTranslateObject('workshops.booking.form'),
  );

  private readonly label = (key: string): string => {
    this.translationsReady();
    return this.transloco.translate(
      key === CUSTOM_WORKSHOP_KEY
        ? 'workshops.booking.form.workshopCustom'
        : `workshops.items.${key}.title`,
    );
  };

  readonly workshopOptions = computed<SelectOption[]>(() =>
    WORKSHOP_KEYS.map((key) => ({ value: key, label: this.label(key) })),
  );

  readonly modeOptions = computed<SelectOption[]>(() => {
    this.translationsReady();
    return WORKSHOP_MODE_KEYS.map((key) => ({
      value: key,
      label: this.transloco.translate(`workshops.booking.form.modes.${key}`),
    }));
  });

  /** Clave de i18n del error de cada campo, o `''` si no hay que mostrarlo. */
  readonly errorKeys = computed<Record<WorkshopField, string>>(() => {
    this.values();
    const none = { workshop: '', mode: '', people: '', name: '', notes: '' };
    if (!this.submitted()) return none;
    const { controls } = this.form;
    const prefix = 'workshops.booking.errors.';
    const keyFor = (field: WorkshopField): string => {
      const errors = controls[field].errors;
      if (!errors) return '';
      if (errors['required'] || errors['workshop'] || errors['mode']) {
        return `${prefix}${field}Required`;
      }
      if (errors['people']) return `${prefix}peopleInvalid`;
      return `${prefix}tooLong`;
    };
    return {
      workshop: keyFor('workshop'),
      mode: keyFor('mode'),
      people: keyFor('people'),
      name: keyFor('name'),
      notes: keyFor('notes'),
    };
  });

  /** URL del enlace directo de WhatsApp; el saludo llega ya traducido. */
  directUrl(greeting: string): string {
    return buildWhatsAppUrl(this.whatsappNumber, greeting);
  }

  /**
   * Cambiar cualquier campo retira el panel: su enlace reabre el borrador del ultimo envio y no
   * debe apuntar a algo distinto de lo que muestra el formulario.
   */
  setValue(field: WorkshopField, value: string): void {
    this.draftUrl.set(null);
    this.form.controls[field].setValue(value);
  }

  /**
   * Preselecciona el formulario desde una tarjeta o desde la banda y lleva el foco al
   * desplegable de taller. Se espera al siguiente ciclo para que Angular pinte el valor
   * antes de enfocar; sin `behavior: 'smooth'`, para respetar `prefers-reduced-motion`.
   */
  preselect(patch: { workshop: string; mode?: (typeof WORKSHOP_MODE_KEYS)[number] }): void {
    this.draftUrl.set(null);
    this.form.patchValue(patch);
    afterNextRender(() => this.doc.getElementById(WORKSHOP_FIELD_IDS.workshop)?.focus(), {
      injector: this.injector,
    });
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      const first = WORKSHOP_FIELD_ORDER.find(
        (field) => this.form.controls[field].invalid,
      ) as WorkshopField;
      this.doc.getElementById(WORKSHOP_FIELD_IDS[first])?.focus();
      return;
    }

    const value = this.form.getRawValue();
    const workshopLabel = this.label(value.workshop);
    const modeLabel = this.transloco.translate(`workshops.booking.form.modes.${value.mode}`);
    const t = (key: string) => this.transloco.translate(`workshops.booking.draft.${key}`);
    const text = composeWorkshopMessage(value, workshopLabel, modeLabel, {
      greeting: t('greeting'),
      workshop: t('workshop'),
      mode: t('mode'),
      people: t('people'),
      name: t('name'),
      notes: t('notes'),
    });
    const url = buildWhatsAppUrl(this.whatsappNumber, text);

    // Con `noopener` el navegador devuelve siempre `null`: no se puede saber si se abrio.
    // De ahi el panel con el enlace de reserva. En el servidor `defaultView` es `null`.
    this.doc.defaultView?.open(url, '_blank', 'noopener,noreferrer');
    this.draftUrl.set(url);
  }
}
