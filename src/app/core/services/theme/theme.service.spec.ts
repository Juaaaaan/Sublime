import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { THEME_STORAGE_KEY } from '../../../shared/consts/theme/theme.const';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let listener: (event: MediaQueryListEvent) => void;
  let systemDark: boolean;

  beforeEach(() => {
    systemDark = false;
    localStorage.removeItem(THEME_STORAGE_KEY);
    spyOn(window, 'matchMedia').and.callFake(
      () =>
        ({
          matches: systemDark,
          addEventListener: (_: string, fn: (event: MediaQueryListEvent) => void) => (listener = fn),
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList,
    );
  });

  afterEach(() => {
    localStorage.removeItem(THEME_STORAGE_KEY);
    delete document.documentElement.dataset['theme'];
  });

  const create = () => TestBed.inject(ThemeService);
  const attribute = () => document.documentElement.dataset['theme'];

  it('follows the system when nothing is stored', () => {
    systemDark = true;

    expect(create().theme()).toBe('dark');
    expect(attribute()).toBe('dark');
  });

  it('follows a system change while the page is open', () => {
    const service = create();
    listener({ matches: true } as MediaQueryListEvent);

    expect(service.theme()).toBe('dark');
  });

  it('prefers the stored choice over the system', () => {
    systemDark = true;
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    const service = create();
    listener({ matches: true } as MediaQueryListEvent);

    expect(service.theme()).toBe('light');
  });

  it('toggles both ways and remembers the choice', () => {
    const service = create();

    service.toggle();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(attribute()).toBe('dark');

    service.toggle();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(attribute()).toBe('light');
  });

  it('still changes theme when storage is blocked', () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('blocked');
    spyOn(Storage.prototype, 'setItem').and.throwError('blocked');
    const service = create();

    service.toggle();

    expect(service.theme()).toBe('dark');
  });

  it('does nothing on the server', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });

    expect(create().theme()).toBe('light');
    expect(window.matchMedia).not.toHaveBeenCalled();
  });
});
