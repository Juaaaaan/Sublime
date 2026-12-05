import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { px, renderAt, waitForProjectStyles } from '../../testing/measure';
import { CareHighlights } from './care-highlights';

describe('CareHighlights', () => {
  let fixture: ComponentFixture<CareHighlights>;

  const el = () => fixture.nativeElement as HTMLElement;
  const wrapped = () => `<div class="mx-auto max-w-content px-10">${el().outerHTML}</div>`;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CareHighlights, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CareHighlights);
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el().remove());

  it('should list the three values once, with a single screen-reader-only h2', () => {
    expect(el().querySelectorAll('ul > li').length).toBe(3);
    const headings = el().querySelectorAll('h1, h2, h3, h4');
    expect(headings.length).toBe(1);
    expect(headings[0].tagName).toBe('H2');
    expect(headings[0].classList.contains('sr-only')).toBeTrue();
    expect(headings[0].textContent?.trim()).toBe('Lo que nos define');
  });

  it('should follow the language', async () => {
    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();

    expect(el().textContent).toContain('One of a kind');
    expect(el().textContent).not.toContain('Elaboración única');
  });

  it('should hide the icons from assistive technology and keep the meaning in text', () => {
    const icons = el().querySelectorAll('svg');
    expect(icons.length).toBe(3);
    icons.forEach((icon) => expect(icon.getAttribute('aria-hidden')).toBe('true'));
  });

  it('should never put white text on sage-leaf', () => {
    const boxes = Array.from(el().querySelectorAll('li > span')) as HTMLElement[];

    expect(boxes.length).toBe(3);
    for (const box of boxes) {
      expect(box.className).not.toContain('sage-leaf');
      expect(box.className).not.toContain('text-white');
    }
    expect(boxes[1].className).toContain('bg-secondary');
  });

  it('should lay out three columns of 336px at 1280px, with 48x48 icon boxes', async () => {
    const { doc, view, dispose } = await renderAt(wrapped(), 1280);

    try {
      const card = doc.querySelector('section') as HTMLElement;
      const list = doc.querySelector('ul') as HTMLElement;
      const columns = view.getComputedStyle(list).gridTemplateColumns.split(' ');

      // design.md da 336px contando el interior de la tarjeta sin su borde de 1px: con el borde
      // (1120 - 2 - 64 - 2 x 24) / 3 son 335,33px. Misma tarjeta, 0,67px de diferencia.
      expect(columns.length).toBe(3);
      for (const column of columns) expect(px(column)).toBeCloseTo(335.33, 0);
      expect(view.getComputedStyle(list).columnGap).toBe('24px');
      expect(view.getComputedStyle(card).paddingLeft).toBe('32px');
      expect(view.getComputedStyle(card).borderTopLeftRadius).toBe('8px');

      for (const box of Array.from(doc.querySelectorAll('li > span')) as HTMLElement[]) {
        const rect = box.getBoundingClientRect();
        expect(rect.width).toBe(48);
        expect(rect.height).toBe(48);
        expect(view.getComputedStyle(box).borderTopLeftRadius).toBe('4px');
      }

      const title = doc.querySelector('li p') as HTMLElement;
      const text = doc.querySelectorAll('li p')[1] as HTMLElement;
      expect(view.getComputedStyle(title).fontSize).toBe('14px');
      expect(view.getComputedStyle(title).fontWeight).toBe('700');
      expect(view.getComputedStyle(title).marginBottom).toBe('2px');
      expect(view.getComputedStyle(text).fontSize).toBe('14px');
    } finally {
      dispose();
    }
  });

  it('should lay three columns from 1024px and stack to one below', async () => {
    for (const [width, columns] of [
      [1024, 3],
      [800, 1],
    ]) {
      const frame = await renderAt(wrapped(), width);
      try {
        const list = frame.doc.querySelector('ul') as HTMLElement;
        expect(frame.view.getComputedStyle(list).gridTemplateColumns.split(' ').length).toBe(columns);
      } finally {
        frame.dispose();
      }
    }

    const narrow = await renderAt(wrapped(), 480);
    try {
      const list = narrow.doc.querySelector('ul') as HTMLElement;
      const style = narrow.view.getComputedStyle(list);
      expect(style.gridTemplateColumns.split(' ').length).toBe(1);
      expect(px(style.gridTemplateColumns)).toBeLessThanOrEqual(480);
      const text = narrow.doc.querySelectorAll('li p')[1] as HTMLElement;
      expect(narrow.view.getComputedStyle(text).fontSize).toBe('12px');
      // Un parrafo de 12px con el interlineado del token (1) se pisaria: tiene que ser mayor.
      expect(px(narrow.view.getComputedStyle(text).lineHeight)).toBeGreaterThan(12);
    } finally {
      narrow.dispose();
    }
  });
});
