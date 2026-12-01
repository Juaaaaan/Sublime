import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { CARE_LINES, CareLine } from '../../consts/care-lines.const';
import { px, renderAt, waitForProjectStyles } from '../../testing/measure';
import { CraftLine } from './craft-line';

describe('CraftLine', () => {
  let fixture: ComponentFixture<CraftLine>;

  const el = () => fixture.nativeElement as HTMLElement;
  const wrapped = () => `<div class="mx-auto max-w-content px-10">${el().outerHTML}</div>`;

  async function render(line: CareLine) {
    fixture = TestBed.createComponent(CraftLine);
    fixture.componentRef.setInput('line', line);
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CraftLine, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  afterEach(() => el().remove());

  describe('content', () => {
    for (const line of CARE_LINES) {
      it(`should show ${line.id} with its range, four tips and a closing tip`, async () => {
        await render(line);

        expect(el().querySelectorAll('h2').length).toBe(1);
        expect(el().querySelectorAll('h3').length).toBe(1);
        expect(el().textContent).toContain(`${line.days.min}-${line.days.max}`);
        expect(el().textContent).toContain('días laborables');

        const list = el().querySelector('ul') as HTMLElement;
        expect(list.querySelectorAll(':scope > li').length).toBe(4);
        for (const item of Array.from(list.querySelectorAll('li'))) {
          expect(item.querySelector('strong')?.textContent?.trim()).toBeTruthy();
          expect(item.querySelector('p')?.textContent?.trim()).toBeTruthy();
          expect(item.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
        }
        expect(el().querySelector('article > div > div:last-child > p')?.textContent).toContain(
          'Consejo del taller:',
        );
      });
    }

    it('should print the extended maximum only on the third line', async () => {
      await render(CARE_LINES[0]);
      expect(el().textContent).not.toContain('hasta 7');
      el().remove();

      await render(CARE_LINES[1]);
      expect(el().textContent).not.toContain('hasta 7');
      el().remove();

      await render(CARE_LINES[2]);
      expect(el().textContent).toContain('(hasta 7 días laborables según disponibilidad técnica)');
    });

    it('should take the days from the data and not from the translation', async () => {
      await render({ ...CARE_LINES[0], days: { min: 9, max: 11 } });
      expect(el().textContent).toContain('9-11');
      expect(el().textContent).not.toContain('3-5');
    });

    it('should follow the language', async () => {
      await render(CARE_LINES[2]);
      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();

      expect(el().textContent).toContain('Custom tote bags');
      expect(el().textContent).toContain('business days');
      expect(el().textContent).toContain('up to 7 business days');
      expect(el().textContent).not.toContain('días laborables');
    });
  });

  describe('layout at 1280px', () => {
    it('should split the card 4/8 over the 1120px container, with the rule on the right', async () => {
      await render(CARE_LINES[0]);
      const { doc, view, dispose } = await renderAt(wrapped(), 1280);

      try {
        const card = doc.querySelector('article') as HTMLElement;
        const [left, right] = Array.from(
          (card.firstElementChild as HTMLElement).children,
        ) as HTMLElement[];

        expect(card.getBoundingClientRect().width).toBe(1120);
        expect(view.getComputedStyle(card).borderTopLeftRadius).toBe('8px');
        expect(view.getComputedStyle(card.firstElementChild!).columnGap).toBe('0px');
        expect(left.getBoundingClientRect().width).toBeCloseTo(372.7, 0);
        expect(right.getBoundingClientRect().width).toBeCloseTo(745.3, 0);

        const leftStyle = view.getComputedStyle(left);
        expect(leftStyle.borderRightWidth).toBe('1px');
        expect(leftStyle.borderBottomWidth).toBe('0px');
        expect(leftStyle.paddingLeft).toBe('32px');

        // Los dos lados se estiran a la misma altura (la caja de tiempo se pega al fondo).
        expect(left.getBoundingClientRect().height).toBeCloseTo(
          right.getBoundingClientRect().height,
          0,
        );
      } finally {
        dispose();
      }
    });

    it('should put the tips in two columns of 332.7px with 16px between them', async () => {
      await render(CARE_LINES[0]);
      const { doc, view, dispose } = await renderAt(wrapped(), 1280);

      try {
        const list = doc.querySelector('ul') as HTMLElement;
        const style = view.getComputedStyle(list);
        const columns = style.gridTemplateColumns.split(' ').map(px);

        expect(columns.length).toBe(2);
        expect(columns[0]).toBeCloseTo(332.7, 0);
        expect(style.columnGap).toBe('16px');
        expect(style.rowGap).toBe('16px');

        const tip = list.querySelector('li') as HTMLElement;
        const tipStyle = view.getComputedStyle(tip);
        expect(tipStyle.paddingLeft).toBe('14px');
        expect(tipStyle.borderTopLeftRadius).toBe('4px');
        expect(tipStyle.columnGap).toBe('12px');
        expect(tip.querySelector('svg')!.getBoundingClientRect().width).toBe(18);
        expect(view.getComputedStyle(tip.querySelector('app-care-icon')!).marginTop).toBe('2px');
        expect(view.getComputedStyle(tip.querySelector('strong')!).marginBottom).toBe('2px');

        const tipText = tip.querySelector('p') as HTMLElement;
        expect(view.getComputedStyle(tipText).fontSize).toBe('12px');
        expect(px(view.getComputedStyle(tipText).lineHeight)).toBeCloseTo(19.5, 1);
      } finally {
        dispose();
      }
    });

    it('should keep the 12/4/12/24px gaps of the text block and the time box spacing', async () => {
      await render(CARE_LINES[0]);
      const { doc, view, dispose } = await renderAt(wrapped(), 1280);

      try {
        const left = (doc.querySelector('article')!.firstElementChild as HTMLElement)
          .firstElementChild as HTMLElement;
        const block = left.firstElementChild as HTMLElement;
        const [badge, title, subtitle, description] = Array.from(block.children) as HTMLElement[];
        const gap = (a: HTMLElement, b: HTMLElement) =>
          b.getBoundingClientRect().top - a.getBoundingClientRect().bottom;

        expect(gap(badge, title)).toBe(12);
        expect(gap(title, subtitle)).toBe(4);
        expect(gap(subtitle, description)).toBe(12);
        // 24px de margen: `justify-between` puede dejar mas, nunca menos.
        const timeBox = left.lastElementChild as HTMLElement;
        expect(gap(description, timeBox)).toBeGreaterThanOrEqual(24);
        // La caja de tiempo esta pegada al fondo de la columna (relleno de 32px).
        expect(left.getBoundingClientRect().bottom - timeBox.getBoundingClientRect().bottom).toBe(
          32,
        );

        const boxStyle = view.getComputedStyle(timeBox);
        expect(boxStyle.paddingTop).toBe('16px');
        expect(boxStyle.borderTopLeftRadius).toBe('4px');

        const figure = timeBox.querySelector('.items-baseline') as HTMLElement;
        const detail = timeBox.lastElementChild as HTMLElement;
        expect(view.getComputedStyle(figure).columnGap).toBe('8px');
        expect(view.getComputedStyle(figure.firstElementChild!).fontSize).toBe('32px');
        expect(view.getComputedStyle(figure.firstElementChild!).fontWeight).toBe('800');
        expect(view.getComputedStyle(detail).marginTop).toBe('8px');
        expect(view.getComputedStyle(detail).paddingTop).toBe('8px');
        expect(view.getComputedStyle(detail).borderTopWidth).toBe('1px');
        // Hueco de 8px entre la cifra y el detalle (margen) sin nota.
        expect(gap(figure, detail)).toBe(8);
      } finally {
        dispose();
      }
    });

    it('should leave 2px above the note of the third line', async () => {
      await render(CARE_LINES[2]);
      const { doc, view, dispose } = await renderAt(wrapped(), 1280);

      try {
        const figure = doc.querySelector('.items-baseline') as HTMLElement;
        const note = figure.nextElementSibling as HTMLElement;

        expect(view.getComputedStyle(note).marginTop).toBe('2px');
        expect(note.getBoundingClientRect().top - figure.getBoundingClientRect().bottom).toBe(2);
      } finally {
        dispose();
      }
    });

    it('should space the closing tip 16px, a rule and 12px of padding', async () => {
      await render(CARE_LINES[0]);
      const { doc, view, dispose } = await renderAt(wrapped(), 1280);

      try {
        const right = (doc.querySelector('article')!.firstElementChild as HTMLElement)
          .lastElementChild as HTMLElement;
        const closing = right.lastElementChild as HTMLElement;
        const style = view.getComputedStyle(closing);

        expect(style.marginTop).toBe('16px');
        expect(style.paddingTop).toBe('12px');
        expect(style.borderTopWidth).toBe('1px');
        expect(style.fontSize).toBe('12px');
        expect(px(style.lineHeight)).toBeGreaterThan(12);
        expect(view.getComputedStyle(right.querySelector('h3')!).marginBottom).toBe('16px');
      } finally {
        dispose();
      }
    });
  });

  describe('layout at 800px', () => {
    it('should stack the two columns, put the rule below and keep two columns of tips', async () => {
      await render(CARE_LINES[0]);
      const { doc, view, dispose } = await renderAt(wrapped(), 800);

      try {
        const [left, right] = Array.from(
          (doc.querySelector('article')!.firstElementChild as HTMLElement).children,
        ) as HTMLElement[];

        expect(right.getBoundingClientRect().top).toBeGreaterThanOrEqual(
          left.getBoundingClientRect().bottom,
        );
        expect(left.getBoundingClientRect().width).toBe(right.getBoundingClientRect().width);
        expect(view.getComputedStyle(left).borderBottomWidth).toBe('1px');
        expect(view.getComputedStyle(left).borderRightWidth).toBe('0px');
        expect(
          view.getComputedStyle(doc.querySelector('ul')!).gridTemplateColumns.split(' ').length,
        ).toBe(2);
      } finally {
        dispose();
      }
    });
  });

  describe('layout at 390px', () => {
    it('should stack everything in one column without overflowing', async () => {
      await render(CARE_LINES[2]);
      const { doc, view, dispose } = await renderAt(wrapped(), 390);

      try {
        expect(
          view.getComputedStyle(doc.querySelector('ul')!).gridTemplateColumns.split(' ').length,
        ).toBe(1);
        expect(doc.documentElement.scrollWidth).toBeLessThanOrEqual(390);
        const left = (doc.querySelector('article')!.firstElementChild as HTMLElement)
          .firstElementChild as HTMLElement;
        expect(view.getComputedStyle(left).paddingLeft).toBe('24px');
      } finally {
        dispose();
      }
    });
  });
});
