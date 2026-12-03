## Purpose

Slide-in modal panel that summarises the cart: lines, quantity changes, subtotal and a link to the cart page, where delivery, total and the order itself live.

## Requirements

### Requirement: Drawer visibility control

The cart drawer SHALL be openable and closable via a boolean signal. When open, it SHALL slide in from the right edge of the viewport. When closed, it SHALL slide out and be removed from the visual flow.

#### Scenario: Open drawer
- **WHEN** the open signal is set to true
- **THEN** the drawer panel slides in from the right with an animation (minimum 300ms duration)
- **THEN** a semi-transparent backdrop overlay appears behind the drawer

#### Scenario: Close drawer via backdrop
- **WHEN** the user clicks the backdrop overlay
- **THEN** the drawer slides out to the right with an exit animation
- **THEN** the backdrop disappears
- **THEN** a closed event is emitted

#### Scenario: Close drawer via close button
- **WHEN** the user clicks the close button inside the drawer header
- **THEN** the drawer closes with the same exit animation behavior

### Requirement: Cart items display

The drawer SHALL display all items from CartService's `items` signal. Each item SHALL show product name, unit price, current quantity, and line subtotal.

#### Scenario: Cart with items
- **WHEN** the drawer is open and CartService contains items
- **THEN** each item displays: product name, unit price (EUR formatted), quantity, and line total (price × quantity)

#### Scenario: Empty cart
- **WHEN** the drawer is open and CartService contains no items
- **THEN** a message indicates the cart is empty
- **THEN** the checkout button is not displayed

### Requirement: Quantity editing
The user SHALL be able to increase and decrease quantities, and remove lines, directly in the drawer. At one unit the decrement control SHALL be `aria-disabled` and do nothing; only the remove control SHALL delete a line. At the maximum of the line the drawer SHALL show the reason, tied to the increment control with `aria-describedby`. Each change SHALL be announced in a live region inside the dialog.

#### Scenario: Increase quantity
- **WHEN** the user clicks the increment control on a cart item below its maximum
- **THEN** CartService.updateQuantity is called with quantity + 1
- **THEN** the line total and cart total update reactively and the change is announced

#### Scenario: Decrease quantity above one
- **WHEN** the user clicks the decrement control on a cart item with quantity > 1
- **THEN** CartService.updateQuantity is called with quantity - 1

#### Scenario: Decrease quantity at one
- **WHEN** the user clicks the decrement control on a cart item with quantity = 1
- **THEN** nothing changes and the control is announced as disabled

#### Scenario: Remove item explicitly
- **WHEN** the user clicks the remove/delete control on a cart item
- **THEN** CartService.removeItem is called for that product and the removal is announced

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

### Requirement: Internationalization

All user-facing text in the drawer SHALL use Transloco translation keys. The component SHALL work with both `es` (default) and `en` locales.

#### Scenario: Language switch
- **WHEN** the active locale changes
- **THEN** all drawer labels, messages, and button text update to the new locale

### Requirement: SSR compatibility

The drawer component SHALL not access browser-only APIs (`window`, `document`, `localStorage`) during server-side rendering.

#### Scenario: Server render
- **WHEN** the component renders on the server
- **THEN** no runtime errors occur
- **THEN** animation setup is deferred to the browser via platform checks

### Requirement: Opening survives a slow or failed download
The drawer is downloaded on demand. While it downloads the web SHALL say so, further activations of the cart button SHALL NOT cancel the opening, and if the download fails it SHALL offer a link to `/carrito`.

#### Scenario: Failed download
- **WHEN** the drawer cannot be downloaded
- **THEN** an alert offers the cart page

### Requirement: The drawer respects reduced motion
With `prefers-reduced-motion: reduce` the drawer SHALL open and close without sliding.

#### Scenario: Reduced motion
- **WHEN** the visitor prefers reduced motion
- **THEN** no slide animation runs

### Requirement: The drawer behaves as a dialog
The open drawer SHALL be exposed as a modal dialog with an accessible name, receive focus, keep it inside, close with Escape and return focus to the control that opened it.

#### Scenario: Escape
- **WHEN** the drawer is open and the user presses Escape
- **THEN** it closes and focus returns to the cart button
