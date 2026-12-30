import { Routes } from '@angular/router';
import { LayoutComponent } from './shared/components/layout/layout/layout';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        data: { seo: 'home' },
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
      },
      {
        // La pagina se retiro (change `remove-collections`). En Vercel responde antes `vercel.json`.
        path: 'colecciones',
        pathMatch: 'full',
        redirectTo: 'joyeria',
      },

      {
        path: 'cuidados',
        pathMatch: 'full',
        data: { seo: 'care' },
        loadComponent: () => import('./features/health-care/health-care').then((m) => m.HealthCare),
      },

      {
        path: 'envios-y-devoluciones',
        pathMatch: 'full',
        data: { seo: 'returns' },
        loadComponent: () => import('./features/returns/returns').then((m) => m.Returns),
      },
      {
        path: 'aviso-legal',
        pathMatch: 'full',
        data: { seo: 'legalNotice' },
        loadComponent: () =>
          import('./features/legal-notice/legal-notice').then((m) => m.LegalNotice),
      },
      {
        path: 'politica-de-privacidad',
        pathMatch: 'full',
        data: { seo: 'privacy' },
        loadComponent: () => import('./features/privacy/privacy').then((m) => m.Privacy),
      },
      {
        path: 'terminos-y-condiciones',
        pathMatch: 'full',
        data: { seo: 'terms' },
        loadComponent: () => import('./features/terms/terms').then((m) => m.Terms),
      },

      {
        path: 'stock',
        pathMatch: 'full',
        data: { seo: 'stock' },
        loadComponent: () => import('./features/stock/stock').then((m) => m.Stock),
      },

      {
        path: 'personaliza',
        pathMatch: 'full',
        data: { seo: 'customize' },
        loadComponent: () => import('./features/customize/customize').then((m) => m.Customize),
      },

      {
        path: 'tote-bags',
        pathMatch: 'full',
        data: { seo: 'toteBags' },
        loadComponent: () => import('./features/tote-bags/tote-bags').then((m) => m.ToteBags),
      },

      {
        path: 'joyeria',
        pathMatch: 'full',
        data: { seo: 'jewelry' },
        loadComponent: () => import('./features/jewelry/jewelry').then((m) => m.Jewelry),
      },

      {
        path: 'talleres',
        pathMatch: 'full',
        data: { seo: 'workshops' },
        loadComponent: () => import('./features/talleres/talleres').then((m) => m.Talleres),
      },

      {
        path: 'carrito',
        pathMatch: 'full',
        data: { seo: 'cart', noindex: true },
        loadComponent: () => import('./features/cart/cart').then((m) => m.Cart),
      },

      {
        path: 'contacto',
        pathMatch: 'full',
        data: { seo: 'contact' },
        loadComponent: () => import('./features/contact/contact').then((m) => m.Contact),
      },

      // `404` se prerenderiza para escribir `404.html`; `**` cubre la navegacion en cliente.
      {
        path: '404',
        data: { seo: 'notFound', noindex: true, canonical: false },
        loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
      },
      {
        path: '**',
        data: { seo: 'notFound', noindex: true, canonical: false },
        loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
      },
    ],
  },
];
