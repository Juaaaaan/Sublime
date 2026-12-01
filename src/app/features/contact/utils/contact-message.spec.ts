import { composeContactMessage, ContactMessageLabels } from './contact-message';

const LABELS: ContactMessageLabels = {
  greeting: 'Hola',
  name: 'Nombre',
  email: 'Correo',
  phone: 'Teléfono',
  subject: 'Asunto',
  message: 'Mensaje',
};

describe('contact message', () => {
  const value = {
    name: ' Ana Pérez ',
    email: 'ana@example.com',
    phone: '612 345 678',
    subject: 'custom' as const,
    message: 'Quiero un colgante & un anillo #2\nsegunda línea ✨ 🌿',
  };

  it('should include the five data and the translated subject label', () => {
    const text = composeContactMessage(value, 'Pieza personalizada', LABELS);

    expect(text).toContain('Nombre: Ana Pérez');
    expect(text).toContain('Correo: ana@example.com');
    expect(text).toContain('Teléfono: 612 345 678');
    expect(text).toContain('Asunto: Pieza personalizada');
    expect(text).toContain(value.message);
    expect(text).not.toContain('custom');
  });
});
