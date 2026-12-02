import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { Pillars } from './pillars';

describe('Pillars', () => {
  let fixture: ComponentFixture<Pillars>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pillars, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
    }).compileComponents();
    fixture = TestBed.createComponent(Pillars);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should have four h3 under one h2', () => {
    expect(el.querySelectorAll('h2').length).toBe(1);
    expect(el.querySelectorAll('h3').length).toBe(4);
    expect(el.querySelector('h4')).toBeNull();
  });

  it('should be labelled by its heading and cap the header at the lead width', () => {
    const section = el.querySelector('section')!;
    expect(section.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')!.id);
    expect(el.querySelector('header')!.className).toContain('max-w-lead-lg');
  });

  it('should lay out 1, 2 and 4 columns', () => {
    const grid = el.querySelector('.grid')!;
    expect(grid.className).toContain('grid-cols-1');
    expect(grid.className).toContain('md:grid-cols-2');
    expect(grid.className).toContain('xl:grid-cols-4');
  });

  it('should make no claim about product safety or biodegradability, in either language', async () => {
    const forbidden =
      /biodegradable|no t[oó]xic|non-toxic|nontoxic|antial[eé]rgic|hypoallergenic|ecol[oó]gic/i;
    expect(el.textContent).not.toMatch(forbidden);
    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();
    expect(el.textContent).not.toMatch(forbidden);
  });
});
