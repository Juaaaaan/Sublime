import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  buttonClasses,
  ButtonSize,
  ButtonVariant,
} from '../../../consts/components/button/button.const';

@Component({
  selector: 'app-button',
  imports: [],
  templateUrl: './button.html',
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>('md');
  disabled = input<boolean>(false);
  loading = input<boolean>(false);
  fullWidth = input<boolean>(false);
  type = input<'button' | 'submit' | 'reset'>('button');

  clicked = output<void>();

  /** Las clases salen de `button.const.ts`, compartidas con la directiva `a[appButton]`. */
  readonly classes = computed(() => buttonClasses(this.variant(), this.size(), this.fullWidth()));

  onClick(): void {
    if (!this.disabled() && !this.loading()) {
      this.clicked.emit();
    }
  }
}
