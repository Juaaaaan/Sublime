import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { PromotionsService } from '../../../../core/services/promotions/promotions.service';
import { ButtonComponent } from '../../../../shared/components/ui/button/button';
import { InputComponent } from '../../../../shared/components/ui/input/input';
import { WELCOME_COUPON } from '../../../../shared/consts/promotions/promotions.const';

/** Campo de cupon de `/carrito`: un solo cupon por pedido, que se puede cambiar o quitar. */
@Component({
  selector: 'app-cart-coupon',
  imports: [ButtonComponent, InputComponent, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-xs' },
  templateUrl: './cart-coupon.html',
})
export class CartCoupon {
  private readonly promotions = inject(PromotionsService);
  private readonly transloco = inject(TranslocoService);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly coupon = this.promotions.coupon;
  protected readonly code = signal('');
  private readonly invalid = signal(false);
  /** `true` tras quitarlo a mano, para anunciarlo. */
  protected readonly removed = signal(false);

  /** Emite cuando el JSON del idioma ya esta cargado: antes no se traduce nada. */
  private readonly texts = toSignal(this.transloco.selectTranslateObject('cartPage.coupon'));

  private text(key: string, params?: Record<string, string | number>): string {
    return this.texts() ? this.transloco.translate(`cartPage.coupon.${key}`, params) : '';
  }

  protected readonly label = computed(() => this.text('label'));
  protected readonly hint = computed(() => {
    const { code, percent } = WELCOME_COUPON;
    return this.text('hint', { code, percent });
  });
  protected readonly error = computed(() => (this.invalid() ? this.text('error') : ''));

  protected type(value: string): void {
    this.code.set(value);
    this.invalid.set(false);
  }

  protected apply(event: Event): void {
    event.preventDefault();
    const applied = this.promotions.apply(this.code());
    this.invalid.set(!applied);
    if (!applied) return;

    this.code.set('');
    this.removed.set(false);
  }

  protected remove(): void {
    this.promotions.remove();
    this.removed.set(true);
    // El boton pulsado desaparece: el foco pasa al campo.
    afterNextRender(() => this.host.nativeElement.querySelector('input')!.focus(), {
      injector: this.injector,
    });
  }
}
