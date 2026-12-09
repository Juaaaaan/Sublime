import { InjectionToken } from '@angular/core';

export interface ConversationRetention {
  readonly amount: number;
  readonly unit: 'months' | 'years';
}

/** Datos de las paginas legales que no se pueden deducir del codigo. `null` = sin rellenar. */
export interface LegalData {
  readonly rightsEmail: string | null;
  readonly conversationRetention: ConversationRetention | null;
}

/**
 * **Unico sitio donde rellenar los datos** de la politica de privacidad. Mientras un dato no
 * exista se queda en `null` y la pagina dice «Pendiente de rellenar». No se inventa ninguno.
 */
export const LEGAL_DATA_PENDING: LegalData = {
  rightsEmail: null,
  conversationRetention: null,
};

/** Los componentes leen los datos por aqui, para poder probar la pagina vacia y rellena. */
export const LEGAL_DATA = new InjectionToken<LegalData>('LEGAL_DATA', {
  providedIn: 'root',
  factory: () => LEGAL_DATA_PENDING,
});

/** Fecha ISO de la ultima revision del texto de las tres paginas legales. */
export const LEGAL_LAST_UPDATED = '2026-12-07';

/**
 * Clases del enlace a la politica de privacidad que va tras la frase de datos de los formularios:
 * zona pulsable de 44px, subrayado visible y el anillo de foco compartido.
 */
export const PRIVACY_LINK_CLASS =
  'inline-flex min-h-11 items-center self-start text-label-sm text-deep-moss underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
