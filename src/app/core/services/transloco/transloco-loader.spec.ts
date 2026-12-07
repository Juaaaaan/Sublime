import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TranslocoHttpLoader } from './transloco-loader';

describe('TranslocoHttpLoader', () => {
  let http: HttpTestingController;
  let loader: TranslocoHttpLoader;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    loader = TestBed.inject(TranslocoHttpLoader);
  });

  afterEach(() => http.verify());

  it('should request the dictionary of the language from /i18n', () => {
    let received: unknown;
    loader.getTranslation('es').subscribe((t) => (received = t));

    const req = http.expectOne('/i18n/es.json');
    expect(req.request.method).toBe('GET');
    req.flush({ hello: 'hola' });

    expect(received).toEqual({ hello: 'hola' });
  });
});
