export type Theme = 'light' | 'dark';

/** Clave de `localStorage`. `src/index.html` la repite literal: corre antes que la aplicacion. */
export const THEME_STORAGE_KEY = 'sublime.theme';

export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';
