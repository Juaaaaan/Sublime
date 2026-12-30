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
import { InputComponent } from '../../shared/components/ui/input/input';
import { RadioCardIcon } from '../../shared/components/ui/radio-group/radio-card-icon';
import { RadioGroup } from '../../shared/components/ui/radio-group/radio-group';
import { TextArea } from '../../shared/components/ui/text-area/text-area';
import {
  FREE_SHIPPING_FROM_EUR,
  formatEuro,
  formatEuroRule,
  HAND_DELIVERY_TOWNS,
  SHIPPING_FEE_EUR,
} from '../../shared/consts/shipping/shipping.const';
import { RadioOption } from '../../shared/models/ui/radio-group.model';
import { buildWhatsAppUrl } from '../../shared/utils/whatsapp/whatsapp-url';
import { normalizePhone, phoneValidator } from '../../shared/validators/phone';
import { requiredTrimmed } from '../../shared/validators/required-trimmed';
import { PRIVACY_LINK_CLASS } from '../legal/consts/legal.const';
import { CUSTOMIZE_MAX_LENGTH, CUSTOMIZE_NAME_MAX_LENGTH } from './consts/customize-form.const';
import {
  CUSTOMIZE_CATEGORIES,
  CUSTOMIZE_CLEAR_COLOUR,
  CUSTOMIZE_COLOUR_FAMILIES,
  CUSTOMIZE_FINISHES,
  CUSTOMIZE_PIECES,
  CUSTOMIZE_VISIBLE_FAMILIES,
  CustomizeCategory,
  CustomizeColour,
  CustomizeColourFamily,
  CustomizeFinish,
  CustomizePiece,
} from './consts/customize-options.const';
import {
  CUSTOMIZE_DEFAULT_IMAGE,
  CUSTOMIZE_MODELS,
  customizePreviewImage,
} from './consts/customize-preview.const';
import { composeCustomizeMessage, CustomizeMessageLabels } from './utils/customize-message';

/** Ids de los campos de texto, para devolverles el foco tras un envio fallido. */
const FIELD_IDS = {
  name: 'customize-name',
  phone: 'customize-phone',
  idea: 'customize-idea',
} as const;

/** Id del panel de resultado, para traerlo a la vista tras enviar. */
const SENT_PANEL_ID = 'customize-sent';

const FOLDED_FAMILIES = CUSTOMIZE_COLOUR_FAMILIES.slice(CUSTOMIZE_VISIBLE_FAMILIES);

/** Textos de `customize.*` que la clase necesita (el resto los pinta la plantilla). */
interface CustomizeTexts {
  categories: Record<CustomizeCategory, string>;
  pieces: Record<CustomizePiece, string>;
  finishes: Record<CustomizeFinish, string>;
  families: Record<CustomizeColourFamily, string>;
  colours: Record<CustomizeColour, string>;
}

@Component({
  selector: 'app-customize',
  imports: [
    RouterLink,
    TranslocoDirective,
    NgOptimizedImage,
    ReactiveFormsModule,
    ButtonComponent,
    Callout,
    InputComponent,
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

  readonly ids = FIELD_IDS;
  readonly sentPanelId = SENT_PANEL_ID;
  readonly max = CUSTOMIZE_MAX_LENGTH;
  readonly foldedCount = FOLDED_FAMILIES.reduce((sum, family) => sum + family.colours.length, 0);

  readonly form = inject(FormBuilder).nonNullable.group({
    category: [CUSTOMIZE_CATEGORIES[0] as CustomizeCategory],
    piece: [CUSTOMIZE_PIECES.jewellery[0] as CustomizePiece],
    model: [''],
    finish: [CUSTOMIZE_FINISHES[0].key as CustomizeFinish],
    colour: [CUSTOMIZE_CLEAR_COLOUR.key as CustomizeColour],
    name: ['', [requiredTrimmed, Validators.maxLength(CUSTOMIZE_NAME_MAX_LENGTH)]],
    phone: ['', [phoneValidator]],
    idea: ['', [Validators.maxLength(CUSTOMIZE_MAX_LENGTH)]],
  });

  /** Los primitivos no tienen `ControlValueAccessor`: el valor llega a ellos por esta senal. */
  readonly values = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  private readonly current = computed(() => {
    this.values();
    return this.form.getRawValue();
  });

  /**
   * Los primitivos no emiten perdida de foco, asi que no hay «tocado»: los errores aparecen
   * tras el primer intento de envio y desde entonces se corrigen en vivo.
   */
  readonly submitted = signal(false);

  /** URL de la conversacion abierta; mientras sea `null` no hay panel. */
  readonly draftUrl = signal<string | null>(null);

  /** Las familias plegadas estan a la vista. */
  readonly expanded = signal(false);

  private readonly texts = toSignal(
    this.transloco.selectTranslateObject<CustomizeTexts>('customize'),
    { initialValue: null },
  );

  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  /** Nombre traducido de una opcion; vacio mientras el idioma no ha cargado. */
  private text<G extends keyof CustomizeTexts>(group: G, key: keyof CustomizeTexts[G]): string {
    return String(this.texts()?.[group]?.[key] ?? '');
  }

  readonly categoryOptions = computed<RadioOption[]>(() =>
    CUSTOMIZE_CATEGORIES.map((key) => ({
      value: key,
      label: this.text('categories', key),
    })),
  );

  readonly pieceOptions = computed<RadioOption[]>(() =>
    CUSTOMIZE_PIECES[this.current().category].map((key) => ({
      value: key,
      label: this.text('pieces', key),
    })),
  );

  /** Vacio en las piezas sin modelos: entonces el selector no se pinta. */
  readonly modelOptions = computed<RadioOption[]>(() =>
    (CUSTOMIZE_MODELS[this.current().piece] ?? []).map(({ key, name }) => ({
      value: key,
      label: name,
    })),
  );

  private readonly model = computed(() => {
    const { piece, model } = this.current();
    return CUSTOMIZE_MODELS[piece]?.find(({ key }) => key === model);
  });

  readonly finishOptions = computed<RadioOption[]>(() =>
    CUSTOMIZE_FINISHES.map(({ key, swatchClass }) => ({
      value: key,
      label: this.text('finishes', key),
      swatchClass,
    })),
  );

  /**
   * Un solo grupo de radios. Plegado, las familias ocultas salen de la lista salvo el color
   * elegido, que se queda a la vista y marcado.
   */
  readonly colourOptions = computed<RadioOption[]>(() => {
    const selected = this.current().colour;
    const expanded = this.expanded();
    const clear: RadioOption = {
      value: CUSTOMIZE_CLEAR_COLOUR.key,
      label: this.text('colours', CUSTOMIZE_CLEAR_COLOUR.key),
      swatchClass: CUSTOMIZE_CLEAR_COLOUR.swatchClass,
    };

    const pigments = CUSTOMIZE_COLOUR_FAMILIES.flatMap((family, index) =>
      family.colours
        .filter(({ key }) => expanded || index < CUSTOMIZE_VISIBLE_FAMILIES || key === selected)
        .map(({ key, pigment, swatchClass }) => {
          const label = this.text('colours', key);
          return {
            value: key,
            label,
            swatchClass,
            group: this.text('families', family.key),
            // El nombre del pigmento solo se repite si aporta algo sobre el traducido.
            description: label.toLowerCase() === pigment.toLowerCase() ? undefined : pigment,
          };
        }),
    );

    return [clear, ...pigments];
  });

  /** La eleccion actual por sus nombres: lo que pintan el resumen y el borrador. */
  readonly summary = computed(() => {
    const { category, piece, finish, colour } = this.current();
    const pigment = CUSTOMIZE_COLOUR_FAMILIES.flatMap((family) => [...family.colours]).find(
      ({ key }) => key === colour,
    );

    return {
      category: this.text('categories', category),
      piece: this.text('pieces', piece),
      model: this.model()?.name ?? '',
      finish: this.text('finishes', finish),
      finishSwatch: CUSTOMIZE_FINISHES.find(({ key }) => key === finish)!.swatchClass,
      colour: this.text('colours', colour),
      colourSwatch: pigment?.swatchClass ?? CUSTOMIZE_CLEAR_COLOUR.swatchClass,
      pigment: pigment?.pigment ?? '',
    };
  });

  /**
   * La foto que acompana a la eleccion: la del modelo si la pieza los tiene; si no, el retoque
   * de color (`tinted`) o la de siempre.
   */
  readonly preview = computed(() => {
    const { piece, finish, colour } = this.current();
    const model = this.model();
    const tinted = model ? null : customizePreviewImage(piece, finish, colour);
    return {
      src: model?.src ?? tinted ?? CUSTOMIZE_DEFAULT_IMAGE,
      imageClass: model?.imageClass ?? 'object-center',
      model,
      tinted: tinted !== null,
    };
  });

  /** Envio y entrega en mano, desde las mismas constantes que la cesta. */
  readonly shipping = computed(() => {
    const lang = this.lang();
    return {
      fee: formatEuro(SHIPPING_FEE_EUR, lang),
      threshold: formatEuroRule(FREE_SHIPPING_FROM_EUR, lang),
      towns: new Intl.ListFormat(lang, { style: 'long', type: 'conjunction' }).format(
        HAND_DELIVERY_TOWNS,
      ),
    };
  });

  /** Claves de i18n de los errores, o `''` si no hay que mostrarlos. */
  readonly errors = computed(() => {
    this.values();
    const { name, phone, idea } = this.form.controls;
    const show = this.submitted();

    return {
      name:
        show && name.errors
          ? name.errors['required']
            ? 'customize.errors.nameRequired'
            : 'customize.errors.tooLong'
          : '',
      phone: show && phone.errors ? 'customize.errors.phoneInvalid' : '',
      idea: show && idea.errors ? 'customize.errors.tooLong' : '',
    };
  });

  readonly nameMax = CUSTOMIZE_NAME_MAX_LENGTH;

  /**
   * Cambiar cualquier campo retira el panel: su enlace reabre el borrador del ultimo envio y no
   * debe apuntar a algo distinto de lo que muestra el formulario.
   */
  setField(field: 'name' | 'phone' | 'idea', value: string): void {
    this.draftUrl.set(null);
    this.form.controls[field].setValue(value);
  }

  /** La pieza marcada pasa a ser la primera de la categoria nueva. */
  setCategory(value: string): void {
    const category = value as CustomizeCategory;
    this.draftUrl.set(null);
    this.form.controls.category.setValue(category);
    this.setPiece(CUSTOMIZE_PIECES[category][0]);
  }

  setPiece(value: string): void {
    this.draftUrl.set(null);
    const piece = value as CustomizePiece;
    this.form.patchValue({ piece, model: CUSTOMIZE_MODELS[piece]?.[0].key ?? '' });
  }

  setModel(value: string): void {
    this.draftUrl.set(null);
    this.form.controls.model.setValue(value);
  }

  setFinish(value: string): void {
    this.draftUrl.set(null);
    this.form.controls.finish.setValue(value as CustomizeFinish);
  }

  setColour(value: string): void {
    this.draftUrl.set(null);
    this.form.controls.colour.setValue(value as CustomizeColour);
  }

  /**
   * Plegar o desplegar mueve el boton cientos de pixeles: se sigue con la vista, sin mover el foco
   * y sin animacion. El orden de tabulacion no cambia: los colores nuevos son del mismo grupo de
   * radios, que es una sola parada justo antes del boton, y se recorren con las flechas.
   */
  toggleColours(button: HTMLElement): void {
    this.expanded.update((expanded) => !expanded);
    this.keepInView(() => button);
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      const first = (['name', 'phone', 'idea'] as const).find(
        (field) => this.form.controls[field].invalid,
      )!;
      this.doc.getElementById(FIELD_IDS[first])?.focus();
      return;
    }

    const { name, phone, idea } = this.form.getRawValue();
    const t = (key: keyof CustomizeMessageLabels) =>
      this.transloco.translate<string>(`customize.draft.${key}`);
    const { category, piece, model, finish, colour, pigment } = this.summary();
    const withPigment =
      pigment && pigment.toLowerCase() !== colour.toLowerCase() ? `${colour} (${pigment})` : colour;

    const text = composeCustomizeMessage(
      { name, phone: normalizePhone(phone), idea },
      { category, piece, model, finish, colour: withPigment },
      {
        greeting: t('greeting'),
        category: t('category'),
        piece: t('piece'),
        model: t('model'),
        finish: t('finish'),
        colour: t('colour'),
        name: t('name'),
        phone: t('phone'),
        idea: t('idea'),
      },
    );
    const url = buildWhatsAppUrl(environment.contact.whatsappNumber, text);

    // Con `noopener` el navegador devuelve siempre `null`: no se puede saber si se abrio.
    // De ahi el panel con el enlace de reserva. En el servidor `defaultView` es `null`.
    this.doc.defaultView?.open(url, '_blank', 'noopener,noreferrer');
    this.draftUrl.set(url);
    // En movil el panel nace bajo el borde de la pantalla.
    this.keepInView(() => this.doc.getElementById(SENT_PANEL_ID));
  }

  /**
   * Trae un elemento a la vista, una vez pintado, sin mover el foco y sin animacion (`instant`),
   * asi que `prefers-reduced-motion` se respeta siempre. `afterNextRender` no corre en el servidor.
   */
  private keepInView(element: () => HTMLElement | null): void {
    afterNextRender(() => element()?.scrollIntoView({ block: 'nearest', behavior: 'instant' }), {
      injector: this.injector,
    });
  }
}
