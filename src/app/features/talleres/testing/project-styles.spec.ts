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
