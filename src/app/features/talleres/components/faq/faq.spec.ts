import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { waitForProjectStyles } from '../../testing/project-styles.spec';
import { Faq } from './faq';

describe('Faq', () => {
  let fixture: ComponentFixture<Faq>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Faq, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
    }).compileComponents();
    fixture = TestBed.createComponent(Faq);
    el = fixture.nativeElement;
    document.body.appendChild(el);
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el.remove());

  const details = () => Array.from(el.querySelectorAll<HTMLDetailsElement>('details'));

  it('should have three details, only the first open, under an h2', () => {
    expect(details().length).toBe(3);
    expect(details().map((d) => d.open)).toEqual([true, false, false]);
    expect(el.querySelector('h2')).toBeTruthy();
    expect(el.querySelector('h3')).toBeNull();
  });

  it('should open and close a question', async () => {
    const second = details()[1];
    second.open = true;
    await fixture.whenStable();
    expect(second.open).toBeTrue();
    second.open = false;
    expect(second.open).toBeFalse();
  });

  it('should make every summary at least 44px tall', () => {
    for (const summary of Array.from(el.querySelectorAll('summary'))) {
      expect(summary.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    }
  });

  it('should rotate the icon when open and keep the focus ring on the summary', () => {
    expect(el.querySelector('summary app-workshop-icon')!.className).toContain(
      'group-open:rotate-180',
    );
    expect(el.querySelector('summary')!.className).toContain('focus-visible:outline-primary');
    expect(el.querySelector('summary')!.className).not.toContain('outline-none');
  });

  it('should give a number-free answer for the at-home question and use no dialog', () => {
    expect(details()[1].querySelector('p')!.textContent).not.toMatch(/\d/);
    expect(el.querySelector('dialog')).toBeNull();
  });
});
