import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { environment } from '../../../environments/environment';
import { ButtonComponent } from '../../shared/components/ui/button/button';
import { Callout } from '../../shared/components/ui/callout/callout';
import { InputComponent } from '../../shared/components/ui/input/input';
import { Select } from '../../shared/components/ui/select/select';
import { TextArea } from '../../shared/components/ui/text-area/text-area';
import { SelectOption } from '../../shared/models/ui/select.model';
import {
  CONTACT_MAX_LENGTH,
  CONTACT_SUBJECT_KEYS,
  ContactSubjectKey,
  isValidEmail,
  isValidPhone,
} from './consts/contact-form.const';
import { buildWhatsAppUrl, composeContactMessage } from './utils/contact-message';

type ContactField = 'name' | 'email' | 'phone' | 'subject' | 'message';

/** Orden visual del formulario: el foco va al primero de estos que sea invalido. */
const FIELD_ORDER: readonly ContactField[] = ['name', 'email', 'phone', 'subject', 'message'];

/** Los ids de los campos, para devolverles el foco tras un envio fallido. */
const FIELD_IDS: Record<ContactField, string> = {
  name: 'contact-name',
  email: 'contact-email',
  phone: 'contact-phone',
  subject: 'contact-subject',
  message: 'contact-message',
};

/**
 * `Validators.required` solo rechaza la cadena vacia: «   » lo cruzaba y abria WhatsApp con
 * «Nombre: » y un mensaje en blanco. `trim()` quita tambien el espacio no separable y los demas
 * espacios Unicode. Conserva la clave `required` para que los mensajes de error no cambien.
 */
const requiredTrimmed: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  String(control.value ?? '').trim() === '' ? { required: true } : null;

const emailValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  !control.value || isValidEmail(control.value) ? null : { email: true };

const phoneValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  !control.value || isValidPhone(control.value) ? null : { phone: true };

const subjectValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  !control.value || (CONTACT_SUBJECT_KEYS as readonly string[]).includes(control.value)
    ? null
    : { subject: true };

@Component({
  selector: 'app-contact',
  imports: [
    TranslocoDirective,
    NgOptimizedImage,
    ReactiveFormsModule,
    ButtonComponent,
    Callout,
    InputComponent,
    Select,
    TextArea,
  ],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  private readonly doc = inject(DOCUMENT);
  private readonly transloco = inject(TranslocoService);

  readonly contactInfo = environment.contact;
  readonly whatsappUrl = `https://wa.me/${environment.contact.whatsappNumber}`;
  readonly mailtoUrl = `mailto:${environment.contact.email}`;

  readonly ids = FIELD_IDS;
  readonly max = CONTACT_MAX_LENGTH;

  readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [requiredTrimmed, Validators.maxLength(CONTACT_MAX_LENGTH.name)]],
    email: [
      '',
      [requiredTrimmed, emailValidator, Validators.maxLength(CONTACT_MAX_LENGTH.email)],
    ],
    phone: [
      '',
      [requiredTrimmed, phoneValidator, Validators.maxLength(CONTACT_MAX_LENGTH.phone)],
    ],
    subject: ['', [Validators.required, subjectValidator]],
    message: ['', [requiredTrimmed, Validators.maxLength(CONTACT_MAX_LENGTH.message)]],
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

  private readonly subjectLabels = toSignal(
    this.transloco.selectTranslateObject<Record<ContactSubjectKey, string>>('contact.subjects'),
  );

  readonly subjectOptions = computed<SelectOption[]>(() => {
    const labels = this.subjectLabels();
    return CONTACT_SUBJECT_KEYS.map((key) => ({ value: key, label: labels?.[key] ?? key }));
  });

  /** Clave de i18n del error de cada campo, o `''` si no hay que mostrarlo. */
  readonly errorKeys = computed<Record<ContactField, string>>(() => {
    this.values();
    const none = { name: '', email: '', phone: '', subject: '', message: '' };
    if (!this.submitted()) return none;
    const { controls } = this.form;
    const keyFor = (field: ContactField, ...formats: [string, string][]): string => {
      const errors = controls[field].errors;
      if (!errors) return '';
      if (errors['required']) return `contact.errors.${field}Required`;
      for (const [error, key] of formats) {
        if (errors[error]) return key;
      }
      return errors['maxlength'] ? 'contact.errors.tooLong' : '';
    };
    return {
      name: keyFor('name'),
      email: keyFor('email', ['email', 'contact.errors.emailInvalid']),
      phone: keyFor('phone', ['phone', 'contact.errors.phoneInvalid']),
      subject: keyFor('subject', ['subject', 'contact.errors.subjectRequired']),
      message: keyFor('message'),
    };
  });

  setValue(field: ContactField, value: string): void {
    this.form.controls[field].setValue(value);
  }

  onSubmit(): void {
    this.submitted.set(true);
    // El error de cada campo se calcula al renderizar; el foco no necesita esperar.
    if (this.form.invalid) {
      this.focusFirstInvalid();
      return;
    }

    const value = this.form.getRawValue();
    const subject = value.subject as ContactSubjectKey;
    const t = (key: string) => this.transloco.translate(`contact.draft.${key}`);
    const text = composeContactMessage(
      { ...value, subject },
      this.subjectLabels()?.[subject] ?? subject,
      {
        greeting: t('greeting'),
        name: t('name'),
        email: t('email'),
        phone: t('phone'),
        subject: t('subject'),
        message: t('message'),
      },
    );
    const url = buildWhatsAppUrl(environment.contact.whatsappNumber, text);

    // Con `noopener` el navegador devuelve siempre `null`: no se puede saber si se abrio.
    // De ahi el panel con el enlace de reserva. En el servidor `defaultView` es `null`.
    this.doc.defaultView?.open(url, '_blank', 'noopener,noreferrer');
    this.draftUrl.set(url);
  }

  private focusFirstInvalid(): void {
    const first = FIELD_ORDER.find((field) => this.form.controls[field].invalid);
    if (first) this.doc.getElementById(FIELD_IDS[first])?.focus();
  }
}
