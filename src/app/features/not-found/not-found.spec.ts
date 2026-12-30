import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { NotFound } from './not-found';
import { routes } from '../../app.routes';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import es from '../../../../public/i18n/es.json';

describe('NotFound', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NotFound, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter(routes)],
    });
  });

  it('should say the page does not exist and link back to the home page', async () => {
    const fixture = TestBed.createComponent(NotFound);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelectorAll('h1').length).toBe(1);
    expect(element.querySelector('h1')?.textContent).toContain(es.notFound.title);
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/');
  });

  it('should keep an unknown address instead of redirecting to the home page', async () => {
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/no-existe');

    expect(router.url).toBe('/no-existe');
    let route = router.routerState.snapshot.root;
    while (route.firstChild) route = route.firstChild;
    expect(route.data).toEqual({ seo: 'notFound', noindex: true, canonical: false });
  });
});
