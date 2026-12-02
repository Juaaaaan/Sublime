import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { CARE_ICONS, CareIconId } from '../../consts/care-icons.const';
import { CareIcon } from './care-icon';

describe('CareIcon', () => {
  let fixture: ComponentFixture<CareIcon>;

  const svg = () => (fixture.nativeElement as HTMLElement).querySelector('svg') as SVGElement;

  async function render(icon: CareIconId, size?: number) {
    fixture = TestBed.createComponent(CareIcon);
    fixture.componentRef.setInput('icon', icon);
    if (size !== undefined) fixture.componentRef.setInput('size', size);
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CareIcon],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  it('should define the 18 icons of the design', () => {
    expect(Object.keys(CARE_ICONS).length).toBe(18);
  });

  for (const id of Object.keys(CARE_ICONS) as CareIconId[]) {
    it(`should draw ${id} as a decorative svg with at least one stroke`, async () => {
      await render(id);

      expect(svg().getAttribute('aria-hidden')).toBe('true');
      expect(svg().getAttribute('focusable')).toBe('false');
      expect(svg().querySelector('title')).toBeNull();
      expect(svg().querySelectorAll('path').length).toBe(CARE_ICONS[id].length);
      expect(svg().querySelectorAll('path').length).toBeGreaterThan(0);
    });
  }

  it('should take its size from the input and default to 24', async () => {
    await render('sun');
    expect(svg().getAttribute('width')).toBe('24');

    await render('sun', 18);
    expect(svg().getAttribute('width')).toBe('18');
    expect(svg().getAttribute('height')).toBe('18');
  });

  it('should keep the 1.5 stroke on a 24 viewBox', async () => {
    await render('truck');
    expect(svg().getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg().getAttribute('stroke-width')).toBe('1.5');
  });
});
