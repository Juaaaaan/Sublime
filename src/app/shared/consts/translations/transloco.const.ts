import { TranslocoTestingOptions } from '@jsverse/transloco';
import en from '../../../../../public/i18n/en.json';
import es from '../../../../../public/i18n/es.json';

export const TRANSLOCO_CONST_CONFIG: TranslocoTestingOptions = {
  langs: { en, es },
  translocoConfig: {
    availableLangs: ['en', 'es'],
    // Debe coincidir con app.config.ts: con defectos distintos, los tests arrancarian
    // en un idioma y la aplicacion en otro.
    defaultLang: 'es',
    reRenderOnLangChange: true,
  },
  preloadLangs: true,
};
