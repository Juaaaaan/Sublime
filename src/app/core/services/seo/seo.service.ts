import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, filter, map, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';

const SHARE_IMAGE_PATH = '/images/home/rc-hero-background.png';
const OG_LOCALES: Record<string, string> = { es: 'es_ES', en: 'en_US' };

interface PageSeo {
  path: string;
  key: string;
  noindex: boolean;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  /** Mantiene título, metadatos, canónica e idioma al día en cada navegación. */
  init(): void {
    this.transloco.langChanges$.subscribe((lang) => {
      this.document.documentElement.lang = lang;
    });

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map((event) => this.pageFrom(event.urlAfterRedirects)),
        filter((page): page is PageSeo => page !== null),
        switchMap(({ path, key, noindex }) =>
          combineLatest([
            this.transloco.selectTranslate<string>(`seo.${key}.title`),
            this.transloco.selectTranslate<string>(`seo.${key}.description`),
            this.transloco.selectTranslate<string>('seo.imageAlt'),
          ]).pipe(
            map(([title, description, imageAlt]) => ({
              path,
              title,
              description,
              imageAlt,
              noindex,
            })),
          ),
        ),
      )
      .subscribe(({ path, title, description, imageAlt, noindex }) =>
        this.apply(path, title, description, imageAlt, noindex),
      );
  }

  private pageFrom(url: string): PageSeo | null {
    let route: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const key = route.data['seo'] as string | undefined;
    return key ? { key, noindex: route.data['noindex'] === true, path: url.split(/[?#]/)[0] } : null;
  }

  private apply(
    path: string,
    title: string,
    description: string,
    imageAlt: string,
    noindex: boolean,
  ): void {
    const url = `${environment.appUrl}${path}`;
    const image = `${environment.appUrl}${SHARE_IMAGE_PATH}`;

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: 'Sublime' });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:image:alt', content: imageAlt });
    this.meta.updateTag({
      property: 'og:locale',
      content: OG_LOCALES[this.transloco.getActiveLang()] ?? OG_LOCALES['es'],
    });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary' });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    // Siempre se retira el anterior: la etiqueta de la página previa no debe sobrevivir.
    this.meta.removeTag('name="robots"');
    if (noindex) {
      this.meta.addTag({ name: 'robots', content: 'noindex' });
    }
    this.setCanonical(url);
  }

  private setCanonical(url: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}
