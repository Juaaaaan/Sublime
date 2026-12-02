/**
 * Espera a que la hoja de estilos de la aplicacion este aplicada antes de medir: sin ella un
 * `getBoundingClientRect` mide un documento desnudo y los `expect` pasan o fallan por nada.
 * Solo lo usan los specs de `talleres`.
 */
export async function waitForProjectStyles(): Promise<void> {
  const probe = document.createElement('div');
  probe.className = 'max-w-content px-margin-safe text-body-lg';
  document.body.appendChild(probe);

  const applied = () => {
    const s = getComputedStyle(probe);
    return s.maxWidth === '1200px' && s.paddingLeft === '32px' && s.fontSize === '18px';
  };

  try {
    for (let i = 0; i < 200 && !applied(); i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    if (!applied()) throw new Error('la hoja de estilos del proyecto no llego a aplicarse');
  } finally {
    probe.remove();
  }
}

describe('waitForProjectStyles', () => {
  it('should resolve once the project stylesheet is applied', async () => {
    await expectAsync(waitForProjectStyles()).toBeResolved();
  });
});

describe('waitForProjectStyles, when the stylesheet is slow or missing', () => {
  const fake = (applied: boolean) =>
    ({
      maxWidth: applied ? '1200px' : '',
      paddingLeft: applied ? '32px' : '',
      fontSize: applied ? '18px' : '',
    }) as CSSStyleDeclaration;

  it('should keep polling until the styles show up', async () => {
    const real = window.getComputedStyle.bind(window);
    let calls = 0;
    spyOn(window, 'getComputedStyle').and.callFake((el: Element, pseudo?: string | null) => {
      calls++;
      return el.className === 'max-w-content px-margin-safe text-body-lg'
        ? fake(calls > 3)
        : real(el, pseudo);
    });
    await expectAsync(waitForProjectStyles()).toBeResolved();
    expect(calls).toBeGreaterThan(3);
  });

  it('should fail loudly, and clean its probe up, when the styles never arrive', async () => {
    const real = window.getComputedStyle.bind(window);
    spyOn(window, 'getComputedStyle').and.callFake((el: Element, pseudo?: string | null) =>
      el.className === 'max-w-content px-margin-safe text-body-lg' ? fake(false) : real(el, pseudo),
    );
    const timers = spyOn(window, 'setTimeout').and.callFake(((fn: () => void) => {
      fn();
      return 0;
    }) as unknown as typeof setTimeout);
    await expectAsync(waitForProjectStyles()).toBeRejectedWithError(/hoja de estilos/);
    expect(timers).toHaveBeenCalledTimes(200);
    expect(document.querySelector('.max-w-content.px-margin-safe.text-body-lg')).toBeNull();
  });
});
