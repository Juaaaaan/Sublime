import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';

import { ContentCard } from './content-card';

@Component({ template: '' })
class StubPage {}

const testRoutes: Routes = [
  { path: '', component: StubPage },
  { path: 'talleres', component: StubPage },
];

/** Pilar del manifiesto: icono proyectado, titulo y texto, y **sin enlace** (decision D-3). */
@Component({
  imports: [ContentCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-content-card variant="pillar" heading="Artesania" description="Cada pieza se hace a mano.">
      <svg cardMedia aria-hidden="true" data-testid="icon"></svg>
    </app-content-card>
  `,
})
class PillarHost {}

/** Tarjeta del bento: foto, etiquetas proyectadas y enlace a una pagina que si existe. */
@Component({
  imports: [ContentCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-content-card
      variant="feature"
      heading="Talleres"
      description="Aprende a trabajar la resina."
      link="/talleres"
      linkLabel="Ver talleres"
    >
      <img cardMedia src="/foto.jpg" alt="Taller de resina" />
      <span data-testid="tag">Resina</span>
    </app-content-card>
  `,
})
class FeatureHost {}

describe('ContentCard', () => {
  let fixture: ComponentFixture<ContentCard>;
  let component: ContentCard;

  const card = () => fixture.nativeElement.querySelector('article') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContentCard, PillarHost, FeatureHost],
      providers: [provideZonelessChangeDetection(), provideRouter(testRoutes)],
    }).compileComponents();

    fixture = TestBed.createComponent(ContentCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('heading', 'Artesania');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should declare OnPush change detection', () => {
    expect((ContentCard as unknown as { ɵcmp: { onPush: boolean } }).ɵcmp.onPush).toBeTrue();
  });

  describe('visual contract', () => {
    const classesOf = (el: HTMLElement) => el.className.split(/\s+/);

    it('should apply the pillar treatment: 8px radius, white fill and a 24px body', async () => {
      const host = TestBed.createComponent(PillarHost);
      await host.whenStable();

      const article = host.nativeElement.querySelector('article') as HTMLElement;
      const body = article.querySelector('div') as HTMLElement;

      expect(classesOf(article)).toContain('rounded-lg');
      expect(classesOf(article)).toContain('bg-surface-container-lowest');
      expect(classesOf(body)).toContain('p-md');
      expect(classesOf(article.querySelector('h3') as HTMLElement)).toContain('text-h3');
    });

    it('should apply the feature treatment: 16px radius and a 32px body', async () => {
      const host = TestBed.createComponent(FeatureHost);
      await host.whenStable();

      const article = host.nativeElement.querySelector('article') as HTMLElement;
      const body = article.querySelector('div') as HTMLElement;

      // `rounded-card` es el token de 16px que abrio este change (D-4). El frame escribe
      // `rounded-2xl`, cuyo nombre en nuestra escala no significa 16px.
      expect(classesOf(article)).toContain('rounded-card');
      expect(classesOf(article)).toContain('bg-forest-mist/20');
      expect(classesOf(body)).toContain('p-8');
      expect(classesOf(article.querySelector('h3') as HTMLElement)).toContain('text-h2');
    });

    it('should use no arbitrary values and no heavy shadow', async () => {
      const host = TestBed.createComponent(FeatureHost);
      await host.whenStable();

      const markup = (host.nativeElement.querySelector('app-content-card') as HTMLElement)
        .innerHTML;

      // El frame pide `shadow-sm` en estas tarjetas, que esta prohibido; y los corchetes
      // esquivarian `lint:tokens`.
      expect(markup).not.toContain('shadow-');
      expect(markup).not.toContain('[');
    });

    it('should keep the link border at full opacity', () => {
      // `border-deep-moss/30` del frame queda por debajo del 3:1 de SC 1.4.11.
      expect(component.linkClasses).toContain('border-outline-variant');
      expect(component.linkClasses).not.toContain('/30');
    });
  });

  describe('copy', () => {
    it('should render the heading it receives as a level 3 heading', async () => {
      const host = TestBed.createComponent(PillarHost);
      await host.whenStable();

      const title = host.nativeElement.querySelector('h3') as HTMLElement;
      expect(title.textContent!.trim()).toBe('Artesania');
    });

    it('should render the description it receives', async () => {
      const host = TestBed.createComponent(PillarHost);
      await host.whenStable();

      expect(host.nativeElement.querySelector('p')!.textContent.trim()).toBe(
        'Cada pieza se hace a mano.',
      );
    });

    it('should render no paragraph when it gets no description', () => {
      expect(card().querySelector('p')).toBeNull();
    });

    it('should render no copy of its own beyond what the caller passes', () => {
      // Solo el titulo que le dio el `beforeEach`: ni etiquetas, ni «leer mas», ni avisos.
      expect(card().textContent!.trim()).toBe('Artesania');
    });

    it('should project the media and the extra content of the caller', async () => {
      const host = TestBed.createComponent(FeatureHost);
      await host.whenStable();

      const article = host.nativeElement.querySelector('article') as HTMLElement;
      const media = article.querySelector('img[cardMedia]') as HTMLElement;
      const body = article.querySelector('div') as HTMLElement;

      // El medio va fuera del cuerpo, a sangre sobre el radio de la tarjeta.
      expect(media).toBeTruthy();
      expect(body.contains(media)).toBeFalse();
      expect(body.querySelector('[data-testid="tag"]')).toBeTruthy();
    });
  });

});
