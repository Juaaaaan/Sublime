import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { HomeBand } from './home-band';

describe('HomeBand', () => {
  let fixture: ComponentFixture<HomeBand>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeBand, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
    }).compileComponents();
    fixture = TestBed.createComponent(HomeBand);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should have an h2, three traits with decorative icons and one button', () => {
    expect(el.querySelectorAll('h2').length).toBe(1);
    expect(el.querySelectorAll('li').length).toBe(3);
    expect(el.querySelectorAll('li svg[aria-hidden="true"]').length).toBe(3);
    expect(el.querySelectorAll('button').length).toBe(1);
  });

  it('should offer no dossier: no download attribute and no link to a PDF', () => {
    expect(el.querySelector('[download]')).toBeNull();
    expect(el.querySelector('a[href$=".pdf"]')).toBeNull();
    expect(el.textContent?.toLowerCase()).not.toContain('dossier');
  });

  it('should hide the decorative blob from assistive technology', () => {
    expect(el.querySelector('section > div[aria-hidden="true"]')).toBeTruthy();
  });

  it('should say nothing about a minimum group size', () => {
    expect(el.textContent).not.toMatch(/\d/);
  });

  it('should emit proposal when the button is activated', () => {
    let count = 0;
    fixture.componentInstance.proposal.subscribe(() => count++);
    el.querySelector('button')!.click();
    expect(count).toBe(1);
  });
});
