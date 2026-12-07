import { formatDate } from '@angular/common';
import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { appConfig } from './app.config';
import { LangDetectorService } from './core/services/transloco/lang-detector.service';
import { SeoService } from './core/services/seo/seo.service';

describe('appConfig initializers', () => {
  const order: string[] = [];
  let spanishDate = '';

  beforeEach(async () => {
    order.length = 0;
    spanishDate = '';

    const detector = jasmine.createSpyObj<LangDetectorService>('LangDetectorService', ['detect']);
    detector.detect.and.callFake(() => {
      order.push('detect');
      // El locale `es` ya tiene que estar registrado cuando se detecta el idioma.
      spanishDate = formatDate(new Date(2026, 0, 15), 'MMMM', 'es');
    });
    const seo = jasmine.createSpyObj<SeoService>('SeoService', ['init']);
    seo.init.and.callFake(() => {
      order.push('seo');
    });

    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: LangDetectorService, useValue: detector },
        { provide: SeoService, useValue: seo },
      ],
    });
    await TestBed.inject(ApplicationInitStatus).donePromise;
  });

  it('should register the es locale before the language is detected', () => {
    expect(spanishDate).toBe('enero');
  });

  it('should detect the language and then start the SEO service on bootstrap', () => {
    expect(order).toEqual(['detect', 'seo']);
  });
});
