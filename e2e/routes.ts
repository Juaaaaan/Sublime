/** Las 14 rutas que el sitio sirve hoy. Añadir una pagina es añadirla aqui. */
export const ROUTES = [
  { path: '/', name: 'home' },
  { path: '/colecciones', name: 'colecciones' },
  { path: '/cuidados', name: 'cuidados' },
  { path: '/stock', name: 'stock' },
  { path: '/personaliza', name: 'personaliza' },
  { path: '/tote-bags', name: 'tote-bags' },
  { path: '/contacto', name: 'contacto' },
  { path: '/talleres', name: 'talleres' },
  { path: '/joyeria', name: 'joyeria' },
  { path: '/carrito', name: 'carrito' },
  { path: '/envios-y-devoluciones', name: 'envios-y-devoluciones' },
  { path: '/aviso-legal', name: 'aviso-legal' },
  { path: '/politica-de-privacidad', name: 'politica-de-privacidad' },
  { path: '/terminos-y-condiciones', name: 'terminos-y-condiciones' },
] as const;
