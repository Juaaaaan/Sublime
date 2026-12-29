import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { ThemeService } from '../../../../core/services/theme/theme.service';
import { Theme } from '../../../consts/theme/theme.const';
import { ThemeToggle } from './theme-toggle';

// Afterwards global (fuera de `describe`): cualquier spec que monte la cabecera deja
// `<html data-theme>` segun el sistema de quien ejecuta, y contaminaba los tests de color.
afterEach(() => {
  delete document.documentElement.dataset['theme'];
});

describe('ThemeToggle', () => {
  it('announces the state and asks the service to toggle', async () => {
    const theme = signal<Theme>('light');
    const toggle = jasmine.createSpy('toggle').and.callFake(() => theme.set('dark'));
    await TestBed.configureTestingModule({
      imports: [
        ThemeToggle,
        TranslocoTestingModule.forRoot({
          langs: { es: { theme: { dark: 'Modo oscuro' } } },
          translocoConfig: { availableLangs: ['es'], defaultLang: 'es' },
          preloadLangs: true,
        }),
      ],
      providers: [{ provide: ThemeService, useValue: { theme, toggle } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(ThemeToggle);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;

    expect(button.getAttribute('aria-label')).toBe('Modo oscuro');
    expect(button.getAttribute('aria-pressed')).toBe('false');

    button.click();
    await fixture.whenStable();

    expect(toggle).toHaveBeenCalled();
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });
});
