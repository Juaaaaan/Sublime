## MODIFIED Requirements

### Requirement: The card is not interactive
The component SHALL be presentational by default: without a requested action it SHALL NOT render a purchase action, SHALL NOT use a pointer cursor and SHALL NOT be focusable. When the host asks for the add-to-cart action, the card SHALL render exactly one button, emit an event when it is activated, and leave the cart to the host.

#### Scenario: No action on the card
- **WHEN** a product is provided without asking for the action
- **THEN** the card contains no `<button>`, no `<a>` and no element with `tabindex`

#### Scenario: Add action requested
- **WHEN** the host asks for the action and the user activates it
- **THEN** the card emits the event once and its accessible name includes the product name
