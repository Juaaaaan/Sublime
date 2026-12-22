import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../consts/translations/transloco.const';
import { PromoCode } from './promo-code';

describe('PromoCode', () => {
  async function mount() {
    TestBed.configureTestingModule({
      imports: [PromoCode, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(PromoCode);
    fixture.componentRef.setInput('code', 'CODIGO');
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const press = async () => {
      el.querySelector('button')!.click();
      await new Promise((resolve) => setTimeout(resolve));
      await fixture.whenStable();
    };
    return { el, press };
  }

  const status = (el: HTMLElement) => el.querySelector('[role="status"]')!.textContent!.trim();

  it('should show the code as selectable text and name it in the copy button', async () => {
    const { el } = await mount();
    const code = el.querySelector('[data-testid="code"]')!;
    expect(code.textContent!.trim()).toBe('CODIGO');
    expect(code.classList).toContain('select-all');
    expect(el.querySelector('button')!.textContent).toContain('Copiar');
    expect(el.querySelector('button')!.textContent).toContain('CODIGO');
    expect(status(el)).toBe('');
  });

  it('should copy the code and announce it', async () => {
    const write = spyOn(navigator.clipboard, 'writeText').and.resolveTo();
    const { el, press } = await mount();

    await press();

    expect(write).toHaveBeenCalledOnceWith('CODIGO');
    expect(status(el)).toBe('Código CODIGO copiado.');
    expect(el.querySelector('button')!.textContent).toContain('Copiado');
  });

  it('should keep the code and announce nothing when copying fails', async () => {
    spyOn(navigator.clipboard, 'writeText').and.rejectWith(new Error('NotAllowedError'));
    const { el, press } = await mount();

    await press();

    expect(status(el)).toBe('');
    expect(el.querySelector('button')!.textContent).not.toContain('Copiado');
    expect(el.querySelector('[data-testid="code"]')!.textContent!.trim()).toBe('CODIGO');
  });
});
