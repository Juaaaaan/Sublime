/**
 * Contrato de la banda de garantias: **seccion 7 del frame WEB**
 * `09d998926bb6412db558fd5451572a06` (tabla «7. Banda de garantias» de `design.md`).
 *
 * ⚠️ **Texto pendiente de revision de Ester** (D-6). El frame promete «Punto de encuentro en
 * Madrid centro y envios certificados», «Packaging 100% consciente... cero plasticos» y
 * «Trato directo»: promesas de servicio y de producto que nadie ha verificado. Se conserva la
 * estructura (tres elementos, icono, titulo, texto) y el texto **no promete nada concreto**:
 * ni lugar, ni certificacion, ni material. Si Ester confirma alguna, se anade a la cadena.
 */
export interface Guarantee {
  readonly id: string;
  readonly titleKey: string;
  readonly textKey: string;
  /** Trazos del icono (viewBox 24, trazo de 1,5), en linea y decorativos. */
  readonly paths: readonly string[];
}

export const GUARANTEES: readonly Guarantee[] = [
  {
    id: 'delivery',
    titleKey: 'guarantees.delivery.title',
    textKey: 'guarantees.delivery.text',
    paths: [
      'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2',
      'M15 18H9',
      'M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14',
      'M9 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
      'M19 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    ],
  },
  {
    id: 'packaging',
    titleKey: 'guarantees.packaging.title',
    textKey: 'guarantees.packaging.text',
    paths: [
      'M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z',
      'M3.3 7 12 12l8.7-5',
      'M12 22V12',
    ],
  },
  {
    id: 'direct',
    titleKey: 'guarantees.direct.title',
    textKey: 'guarantees.direct.text',
    paths: ['M7.9 20A9 9 0 1 0 4 16.1L2 22Z'],
  },
];
