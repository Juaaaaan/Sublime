/**
 * El lienzo de la página y el color del texto, medidos sobre el `<body>` real.
 *
 * Hasta ahora el `<body>` pintaba su fondo con una variable de tema que Tailwind v4 solo emite
 * si alguna clase del proyecto la usa, y ninguna lo hacia: la variable quedaba sin definir, el
 * fondo salia transparente (blanco por accidente) y el texto heredaba el negro del navegador en
 * lugar del verde casi negro del sistema. Y era inestable: nombrar la variable en un simple
 * comentario de cualquier fichero que Tailwind escanee bastaba para que se emitiera y el lienzo
 * pasara a marfil sin que nadie lo hubiera decidido.
 *
 * Decision del usuario (2026-12-01): el lienzo es **blanco**, como las pantallas WEB, y se fija
 * explicitamente. Este caso falla si deja de ser asi, venga el cambio de donde venga.
 */
describe('global page styles', () => {
  async function waitForProjectStyles(): Promise<void> {
    const probe = document.createElement('div');
    probe.className = 'max-w-content';
    document.body.appendChild(probe);
    try {
      for (let i = 0; i < 200 && getComputedStyle(probe).maxWidth !== '1200px'; i++) {
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      if (getComputedStyle(probe).maxWidth !== '1200px') {
        throw new Error('la hoja de estilos del proyecto no llego a aplicarse');
      }
    } finally {
      probe.remove();
    }
  }

  it('should paint the page canvas white and the text in the system near-black green', async () => {
    await waitForProjectStyles();
    const styles = getComputedStyle(document.body);

    // `rgba(0, 0, 0, 0)` es lo que daba la variable sin definir: transparente, no blanco.
    expect(styles.backgroundColor).toBe('rgb(255, 255, 255)');
    // #191d17, `on-surface`. Sin el, el texto heredaba el negro puro del navegador.
    expect(styles.color).toBe('rgb(25, 29, 23)');
  });
});
