## MODIFIED Requirements

### Requirement: Totals display
The drawer SHALL display the subtotal computed reactively from CartService, and SHALL state that shipping is calculated on the cart page. It SHALL NOT compute shipping itself.

#### Scenario: Totals with shipping
- **WHEN** the cart has items and a shipping method is stored
- **THEN** the drawer still shows only the subtotal and the note that shipping is calculated on `/carrito`

#### Scenario: Totals without shipping
- **WHEN** no shipping method has been changed
- **THEN** the drawer shows the same subtotal and note

### Requirement: Checkout access
The drawer SHALL offer a link to `/carrito` and close when it is followed.

#### Scenario: Proceed to checkout
- **WHEN** the user activates the checkout link
- **THEN** the app navigates to `/carrito` and the drawer closes

## REMOVED Requirements

### Requirement: Shipping method selector
**Reason**: la modalidad de entrega se elige en `/carrito`, junto al total que cambia.
**Migration**: requisito «Shipping and total follow the shop rules» de `cart-page`.

## ADDED Requirements

### Requirement: The drawer behaves as a dialog
The open drawer SHALL be exposed as a modal dialog with an accessible name, receive focus, keep it inside, close with Escape and return focus to the control that opened it.

#### Scenario: Escape
- **WHEN** the drawer is open and the user presses Escape
- **THEN** it closes and focus returns to the cart button
