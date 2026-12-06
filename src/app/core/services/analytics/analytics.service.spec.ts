import {
  ApplicationRef,
  Injector,
  PLATFORM_ID,
  provideZonelessChangeDetection,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ANALYTICS_LOADER, AnalyticsService } from './analytics.service';

describe('AnalyticsService', () => {
  function setup(platform: 'browser' | 'server', loader: jasmine.Spy) {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: PLATFORM_ID, useValue: platform },
        { provide: ANALYTICS_LOADER, useValue: loader },
      ],
    });
    return TestBed.inject(AnalyticsService);
  }

  async function render(): Promise<void> {
    TestBed.inject(ApplicationRef).tick();
    await Promise.resolve();
    await Promise.resolve();
  }

  it('should load and start the analytics script after rendering in the browser', async () => {
    const start = jasmine.createSpy('inject');
    const loader = jasmine.createSpy('loader').and.resolveTo({ inject: start });
    const service = setup('browser', loader);

    TestBed.runInInjectionContext(() => service.start());
    expect(loader).not.toHaveBeenCalled();

    await render();
    await render();

    expect(loader).toHaveBeenCalledTimes(1);
    expect(start).toHaveBeenCalledTimes(1);
  });

  it('should never load it on the server', async () => {
    const loader = jasmine.createSpy('loader').and.resolveTo({ inject: () => undefined });
    const service = setup('server', loader);

    TestBed.runInInjectionContext(() => service.start());
    await render();

    expect(loader).not.toHaveBeenCalled();
  });

  it('should swallow a failed load', async () => {
    const loader = jasmine.createSpy('loader').and.rejectWith(new Error('offline'));
    const service = setup('browser', loader);

    TestBed.runInInjectionContext(() => service.start());
    await render();
    await render();

    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('should provide a loader for the real module by default', () => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    expect(typeof TestBed.inject(ANALYTICS_LOADER)).toBe('function');
    expect(TestBed.inject(Injector)).toBeTruthy();
  });
});
