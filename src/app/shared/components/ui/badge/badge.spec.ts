import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Badge } from './badge';

describe('Badge', () => {
  let component: Badge;
  let fixture: ComponentFixture<Badge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Badge],
    }).compileComponents();

    fixture = TestBed.createComponent(Badge);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render content', () => {
    const badge = fixture.nativeElement.querySelector('span');
    expect(badge.textContent.trim()).toBe('');
  });

  it('should apply default variant classes by default', () => {
    const badge = fixture.nativeElement.querySelector('span');
    expect(badge.className).toContain('bg-surface-container');
  });

  it('should apply primary variant classes', () => {
    fixture.componentRef.setInput('variant', 'primary');
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector('span');
    expect(badge.className).toContain('bg-primary-container');
  });

  it('should apply secondary variant classes', () => {
    fixture.componentRef.setInput('variant', 'secondary');
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector('span');
    expect(badge.className).toContain('bg-secondary-container');
  });

  it('should apply outline variant classes', () => {
    fixture.componentRef.setInput('variant', 'outline');
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector('span');
    expect(badge.className).toContain('border-outline-variant');
  });

  it('should apply the token typography classes in every variant', () => {
    // `badge.ts:17` llevaba `font-label-sm`, una clase que no emitia CSS.
    // Se afirma sobre el DOM renderizado, no sobre el getter, para que la
    // aserveracion sobreviva al paso de `classes` a `computed()`.
    const typography = ['text-label-sm', 'font-semibold', 'tracking-label', 'uppercase'];

    for (const variant of ['default', 'primary', 'secondary', 'outline'] as const) {
      fixture.componentRef.setInput('variant', variant);
      fixture.detectChanges();
      const badge = fixture.nativeElement.querySelector('span');
      const classes = badge.className.split(/\s+/);
      for (const cls of typography) {
        expect(classes).toContain(cls);
      }
      expect(classes).not.toContain('font-label-sm');
    }
  });

  /**
   * El contador del carrito de la cabecera. Con `variant="primary"` el numero salia en
   * `on-primary-container` (#949e8d sobre #2c3528 = 4.57:1) y con `size="sm"` a 10px:
   * ilegible justo donde hay que leer una cifra. `counter` lo pone blanco (12.75:1) y
   * conserva el `text-label-sm` de la base, sin tocar lo que usa `product-card`.
   */
  it('should write the counter number in on-primary at 12px', async () => {
    fixture.componentRef.setInput('variant', 'counter');
    fixture.componentRef.setInput('size', 'counter');
    await fixture.whenStable();

    const classes = (fixture.nativeElement.querySelector('span') as HTMLElement).className.split(
      /\s+/,
    );

    expect(classes).toContain('bg-primary-container');
    expect(classes).toContain('text-on-primary');
    expect(classes).not.toContain('text-on-primary-container');
    expect(classes).toContain('text-label-sm');
    expect(classes).not.toContain('text-label-xs');
  });

  // La etiqueta de producto no se mueve: sigue en 10px con su color de siempre.
  it('should leave the primary/sm pairing used by product-card untouched', async () => {
    fixture.componentRef.setInput('variant', 'primary');
    fixture.componentRef.setInput('size', 'sm');
    await fixture.whenStable();

    const classes = (fixture.nativeElement.querySelector('span') as HTMLElement).className.split(
      /\s+/,
    );

    expect(classes).toContain('text-on-primary-container');
    expect(classes).toContain('text-label-xs');
  });

  it('should apply sm size classes', () => {
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector('span');
    expect(badge.className).toContain('text-label-xs');
  });

  it('should reflect a hot change of variant and size without manual detection', async () => {
    // Escenario «Class strings react to input changes» del spec: con `classes` como
    // getter el cambio podia no llegar al marcado bajo zoneless + OnPush, porque un
    // getter solo se reevalua si algo mas dispara la deteccion en el componente.
    // Aqui no se llama a `detectChanges()`: solo se espera a que el fixture se estabilice.
    const badge = () => fixture.nativeElement.querySelector('span') as HTMLElement;

    expect(badge().className).toContain('bg-surface-container');
    expect(badge().className).not.toContain('text-label-xs');

    fixture.componentRef.setInput('variant', 'primary');
    fixture.componentRef.setInput('size', 'sm');
    await fixture.whenStable();

    expect(badge().className).toContain('bg-primary-container');
    expect(badge().className).toContain('text-label-xs');
    expect(badge().className).not.toContain('bg-surface-container');

    fixture.componentRef.setInput('variant', 'outline');
    fixture.componentRef.setInput('size', 'md');
    await fixture.whenStable();

    expect(badge().className).toContain('border-outline-variant');
    expect(badge().className).not.toContain('text-label-xs');
  });
});
