/** Caracteres de un nombre de pieza que entran en el mensaje: acota la longitud de la URL. */
export const MESSAGE_NAME_MAX = 80;

/** Pasos de «Como sigue tu pedido»: cada uno es `cartPage.process.<paso>.{title,text}`. */
export const CART_PROCESS_STEPS = ['talk', 'agree', 'pay'] as const;

/** Metodos de abono (D7): `cartPage.payment.<metodo>`. No hay pago en la web. */
export const CART_PAYMENT_METHODS = ['bizum', 'revolut', 'transfer'] as const;
