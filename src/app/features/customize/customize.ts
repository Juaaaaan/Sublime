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
import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { environment } from '../../../environments/environment';
import { ButtonComponent } from '../../shared/components/ui/button/button';
import { Callout } from '../../shared/components/ui/callout/callout';
import { Chip } from '../../shared/components/ui/chip/chip';
import { RadioCardIcon } from '../../shared/components/ui/radio-group/radio-card-icon';
import { RadioGroup } from '../../shared/components/ui/radio-group/radio-group';
import { TextArea } from '../../shared/components/ui/text-area/text-area';
import { RadioOption } from '../../shared/models/ui/radio-group.model';
import { buildWhatsAppUrl } from '../../shared/utils/whatsapp/whatsapp-url';
import { requiredTrimmed } from '../../shared/validators/required-trimmed';
import {
  CUSTOMIZE_CATEGORY_KEYS,
  CUSTOMIZE_MAX_LENGTH,
  CustomizeCategoryKey,
} from './consts/customize-form.const';
import { composeCustomizeMessage } from './utils/customize-message';
import { PRIVACY_LINK_CLASS } from '../legal/consts/legal.const';

/** Id del area de texto, para devolverle el foco tras un envio fallido. */
const DESCRIPTION_ID = 'customize-description';

/** Id del panel de resultado, para traerlo a la vista tras enviar. */
const SENT_PANEL_ID = 'customize-sent';

@Component({
  selector: 'app-customize',
  imports: [
    RouterLink,
    TranslocoDirective,
    NgOptimizedImage,
    ReactiveFormsModule,
    ButtonComponent,
    Callout,
    Chip,
    RadioGroup,
    RadioCardIcon,
    TextArea,
  ],
  templateUrl: './customize.html',
  styleUrl: './customize.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Customize {
  protected readonly privacyLinkClass = PRIVACY_LINK_CLASS;

  private readonly doc = inject(DOCUMENT);
  private readonly transloco = inject(TranslocoService);

  private readonly injector = inject(Injector);

  readonly descriptionId = DESCRIPTION_ID;
  readonly sentPanelId = SENT_PANEL_ID;
  readonly max = CUSTOMIZE_MAX_LENGTH;

  readonly form = inject(FormBuilder).nonNullable.group({
    category: [CUSTOMIZE_CATEGORY_KEYS[0] as string, [Validators.required]],
    description: ['', [requiredTrimmed, Validators.maxLength(CUSTOMIZE_MAX_LENGTH)]],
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

  private readonly categoryLabels = toSignal(
    this.transloco.selectTranslateObject<Record<CustomizeCategoryKey, string>>(
      'customize.categories',
    ),
    { initialValue: {} as Record<CustomizeCategoryKey, string> },
  );

  readonly categoryOptions = computed<RadioOption[]>(() => {
    const labels = this.categoryLabels();
    return CUSTOMIZE_CATEGORY_KEYS.map((key) => ({ value: key, label: labels[key] }));
  });

  /** Clave de i18n del error de la descripcion, o `''` si no hay que mostrarlo. */
  readonly descriptionError = computed(() => {
    this.values();
    if (!this.submitted()) return '';
    const { errors } = this.form.controls.description;
    if (!errors) return '';
    return errors['required'] ? 'customize.errors.descriptionRequired' : 'customize.errors.tooLong';
  });

  /**
   * Cambiar cualquier campo retira el panel: su enlace reabre el borrador del ultimo envio y no
   * debe apuntar a algo distinto de lo que muestra el formulario.
   */
  setCategory(value: string): void {
    this.draftUrl.set(null);
    this.form.controls.category.setValue(value);
  }

  setDescription(value: string): void {
    this.draftUrl.set(null);
    this.form.controls.description.setValue(value);
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.doc.getElementById(DESCRIPTION_ID)?.focus();
      return;
    }

    const value = this.form.getRawValue();
    const t = (key: string) => this.transloco.translate(`customize.draft.${key}`);
    const text = composeCustomizeMessage(
      value,
      this.categoryLabels()[value.category as CustomizeCategoryKey],
      { greeting: t('greeting'), category: t('category'), description: t('description') },
    );
    const url = buildWhatsAppUrl(environment.contact.whatsappNumber, text);

    // Con `noopener` el navegador devuelve siempre `null`: no se puede saber si se abrio.
    // De ahi el panel con el enlace de reserva. En el servidor `defaultView` es `null`.
    this.doc.defaultView?.open(url, '_blank', 'noopener,noreferrer');
    this.draftUrl.set(url);
    this.revealPanel();
  }

  /**
   * En movil el panel nace bajo el borde de la pantalla. Se trae a la vista sin mover el foco y
   * sin animacion (`instant`), asi que `prefers-reduced-motion` se respeta siempre. `afterNextRender`
   * no corre en el servidor.
   */
  private revealPanel(): void {
    afterNextRender(
      () =>
        this.doc
          .getElementById(SENT_PANEL_ID)
          ?.scrollIntoView({ block: 'nearest', behavior: 'instant' }),
      { injector: this.injector },
    );
  }
}
