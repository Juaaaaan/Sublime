import { buildWhatsAppUrl } from '../../../shared/utils/whatsapp/whatsapp-url';
import { MESSAGE_NAME_MAX } from '../consts/cart-page.const';
import { CartMessageData, CartMessageLabels, composeCartMessage } from './cart-message';

const LABELS: CartMessageLabels = {
  greeting: 'Hola, quiero hacer este pedido:',
  subtotal: 'Subtotal',
  delivery: 'Entrega',
  shipping: 'Envío',
  total: 'Total estimado',
  coupon: 'Cupón',
  gift: 'El pedido lleva un marcapáginas de regalo.',
  closing: '¿Me confirmáis disponibilidad? Gracias.',
};

const ORDER: CartMessageData = {
  lines: [
    { name: 'Pendientes «Brumá» & ñandú #2', quantity: 2, amountLabel: '42 €' },
    { name: 'Colgante 100% flor + oro?', quantity: 1, amountLabel: '2,99 €' },
  ],
  subtotalLabel: '44,99 €',
  methodLabel: 'Envío peninsular',
  shippingLabel: '3,99 €',
  totalLabel: '48,98 €',
};

describe('composeCartMessage', () => {
  it('should write the greeting, one line per piece, the amounts and the closing', () => {
    expect(composeCartMessage(LABELS, ORDER)).toBe(
      [
        'Hola, quiero hacer este pedido:',
        '',
        '• 2 × Pendientes «Brumá» & ñandú #2: 42 €',
        '• 1 × Colgante 100% flor + oro?: 2,99 €',
        '',
        'Subtotal: 44,99 €',
        'Entrega: Envío peninsular',
        'Envío: 3,99 €',
        'Total estimado: 48,98 €',
        '',
        '¿Me confirmáis disponibilidad? Gracias.',
      ].join('\n'),
    );
  });

  it('should add the coupon after the subtotal and the gift before the closing', () => {
    const lines = composeCartMessage(LABELS, {
      ...ORDER,
      coupon: { code: 'BIENVENIDA', discountLabel: '-4,50 €' },
      fridayGift: true,
    }).split('\n');

    expect(lines[lines.indexOf('Subtotal: 44,99 €') + 1]).toBe('Cupón BIENVENIDA: -4,50 €');
    expect(lines.slice(-3)).toEqual([LABELS.gift, '', LABELS.closing]);
  });

  it('should keep accents and symbols intact through the WhatsApp URL', () => {
    const message = composeCartMessage(LABELS, ORDER);
    const url = new URL(buildWhatsAppUrl('34000000000', message));

    expect(url.searchParams.get('text')).toBe(message);
  });

  it('should shorten a very long name without splitting a character', () => {
    const name = '🌿'.repeat(MESSAGE_NAME_MAX + 20);
    const message = composeCartMessage(LABELS, {
      ...ORDER,
      lines: [{ name, quantity: 1, amountLabel: '1 €' }],
    });

    expect(message).toContain(`${'🌿'.repeat(MESSAGE_NAME_MAX - 1)}…`);
    expect(() => encodeURIComponent(message)).not.toThrow();
  });

  it('should keep the URL of a full cart of long accented names within what WhatsApp takes', () => {
    const lines = Array.from({ length: 10 }, (_, i) => ({
      name: `Pendientes botánicos de resina número ${i} `.repeat(6),
      quantity: 10,
      amountLabel: '1.234,56 €',
    }));

    const url = buildWhatsAppUrl(
      '34000000000',
      composeCartMessage(LABELS, {
        ...ORDER,
        lines,
        coupon: { code: 'CUMPLESUBLIME', discountLabel: '-864,20 €' },
        fridayGift: true,
      }),
    );

    // 8000: margen conservador; WhatsApp no documenta un maximo y la prueba real es manual.
    expect(url.length).toBeLessThan(8000);
    expect(decodeURIComponent(url).match(/• 10 ×/g)?.length).toBe(10);
  });
});
