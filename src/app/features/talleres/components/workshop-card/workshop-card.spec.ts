import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { WORKSHOPS } from '../../consts/workshops.const';
import { waitForProjectStyles } from '../../testing/project-styles.spec';
import { Talleres } from '../../talleres';
import { WorkshopCard } from './workshop-card';

describe('WorkshopCard', () => {
  let fixture: ComponentFixture<Talleres>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Talleres, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(Talleres);
    el = fixture.nativeElement;
    document.body.appendChild(el);
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el.remove());

  const cards = () => Array.from(el.querySelectorAll<HTMLElement>('article'));

  it('should render one card per workshop, in the order of the constant', () => {
    const titles = cards().map((card) => card.querySelector('h3')?.textContent?.trim());
    expect(titles).toEqual(['Alambrismo y joyería', 'Joyería en resina UV', 'Tote bags DTF']);
    expect(cards().length).toBe(WORKSHOPS.length);
  });

  it('should show the three rows and the takeaway box, with no truncation', () => {
    for (const card of cards()) {
      expect(card.querySelectorAll('strong').length).toBe(3);
      expect(card.querySelector('.truncate, .text-ellipsis')).toBeNull();
      expect(card.textContent).toContain('Qué te llevas');
    }
  });

  it('should keep the colour frame decorative on the workshops without a photo', () => {
    for (const card of cards().slice(0, 2)) {
      expect(card.querySelector('img')).toBeNull();
      expect(card.querySelector('div[aria-hidden="true"]')).toBeTruthy();
    }
  });

  it('should fill the tote bags frame with a lazy local photo with a translated alt', async () => {
    const card = cards()[2];
    const img = card.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('images/talleres/rc-taller-tote-bags.webp');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(getComputedStyle(img).position).toBe('absolute');
    expect(img.closest('[aria-hidden="true"]')).toBeNull();
    expect(card.querySelector('div[aria-hidden="true"]')).toBeNull();
    expect(img.getAttribute('alt')).toBe(
      'Varias mujeres preparan bolsas de tela en torno a una mesa',
    );

    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();
    expect(card.querySelector('img')!.getAttribute('alt')).toBe(
      'Several women preparing canvas bags around a table',
    );
  });

  it('should frame the photo at its own ratio below lg, and keep a fixed height otherwise', () => {
    const frames = cards().map((card) => card.querySelector('.relative')!.classList);
    for (const frame of [frames[0], frames[1]]) {
      expect(frame.contains('h-72')).toBeTrue();
      expect(frame.contains('aspect-4/3')).toBeFalse();
    }
    expect(frames[2].contains('aspect-4/3')).toBeTrue();
    expect(frames[2].contains('lg:aspect-auto')).toBeTrue();
    expect(frames[2].contains('lg:h-72')).toBeTrue();
    expect(frames[2].contains('h-72')).toBeFalse();
  });

  it('should name each button with its visible text first and its workshop after', () => {
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('article button'));
    expect(buttons.length).toBe(3);
    buttons.forEach((button, i) => {
      const name = button.textContent!.replace(/\s+/g, ' ').trim();
      expect(name.startsWith('Reservar o consultar fechas')).toBeTrue();
      expect(name).toContain(cards()[i].querySelector('h3')!.textContent!.trim());
      expect(button.querySelector('.sr-only')).toBeTruthy();
    });
  });

  it('should show no price or currency symbol, in either language', async () => {
    const forbidden = /[€$£]|\bEUR\b|\bUSD\b/;
    expect(
      cards()
        .map((c) => c.textContent)
        .join(' '),
    ).not.toMatch(forbidden);
    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();
    expect(
      cards()
        .map((c) => c.textContent)
        .join(' '),
    ).not.toMatch(forbidden);
    expect(cards()[0].querySelector('h3')?.textContent?.trim()).toBe('Wire work and jewellery');
  });

  it('should emit the id of the workshop when its button is activated', () => {
    const card = fixture.debugElement
      .queryAll(By.directive(WorkshopCard))
      .map((d) => d.componentInstance as WorkshopCard);
    const emitted: string[] = [];
    card.forEach((c) => c.reserve.subscribe((id) => emitted.push(id)));
    el.querySelectorAll<HTMLButtonElement>('article button').forEach((b) => b.click());
    expect(emitted).toEqual(['wire', 'uv-resin', 'totes']);
  });

  it('should not overflow the card when a row holds a 200-character word', async () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.setTranslation(
      { workshops: { items: { wire: { includes: 'x'.repeat(200) } } } },
      'es',
      { merge: true },
    );
    await fixture.whenStable();

    const host = el.querySelector('app-workshop-card') as HTMLElement;
    host.style.width = '346px';
    const article = host.querySelector('article') as HTMLElement;
    expect(article.scrollWidth).toBeLessThanOrEqual(article.clientWidth);
    for (const row of Array.from(article.querySelectorAll<HTMLElement>('.space-y-2\\.5 > div'))) {
      expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
    }
  });
});
