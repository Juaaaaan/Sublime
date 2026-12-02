import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { IconName, WORKSHOP_ICONS } from '../../consts/workshop-icons.const';
import { WorkshopIcon } from './workshop-icon';

const NAMES = [
  'palette',
  'spa',
  'directions_car',
  'redeem',
  'local_shipping',
  'group',
  'favorite',
  'schedule',
  'workspace_premium',
  'inventory_2',
  'chat',
  'mail',
  'expand_more',
  'eco',
  'check_circle',
  'cottage',
  'calendar_month',
] as const satisfies readonly IconName[];

@Component({
  imports: [WorkshopIcon],
  template: `<app-workshop-icon [name]="name" class="size-5" />`,
})
class Host {
  name: IconName = 'palette';
}

describe('WorkshopIcon', () => {
  it('should offer exactly the seventeen icons of the page', () => {
    expect(Object.keys(WORKSHOP_ICONS).sort()).toEqual([...NAMES].sort());
    expect(NAMES.length).toBe(17);
  });

  for (const name of NAMES) {
    it(`should draw ${name} as a decorative stroke in the text colour`, async () => {
      const fixture = TestBed.createComponent(Host);
      fixture.componentInstance.name = name;
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();

      const svg = fixture.nativeElement.querySelector('svg') as SVGElement;
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('stroke')).toBe('currentColor');
      expect(svg.querySelector('path')?.getAttribute('d')?.length).toBeGreaterThan(5);

      fixture.nativeElement.remove();
    });
  }
});
