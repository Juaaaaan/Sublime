## MODIFIED Requirements

### Requirement: Product name is displayed

The component SHALL display the product's `name` as a level-3 heading (`<h3>`).

#### Scenario: Name visible
- **WHEN** a product with name "Ocean Waves Tray" is provided
- **THEN** the text "Ocean Waves Tray" is rendered in an `<h3>` element

### Requirement: Price is displayed in EUR

The component SHALL display the product's price formatted as EUR currency with the number format of the active language.

#### Scenario: Price formatting
- **WHEN** a product with price `45.50` is provided and the active language is Spanish
- **THEN** the displayed price is formatted as "45,50 €" (EUR, es locale)

#### Scenario: Price formatting in English
- **WHEN** a product with price `45.50` is provided and the active language is English
- **THEN** the displayed price uses the English number format with the euro symbol

### Requirement: Product image renders SSR-safe

The component SHALL render the product's primary image using `NgOptimizedImage` (`ngSrc`). Image rendering SHALL be gated behind an `isPlatformBrowser` check so the server does not emit an `<img>` tag that causes hydration mismatches. When no image is available, or the image fails to load, the component SHALL display a translated placeholder.

#### Scenario: Image renders in browser
- **WHEN** the component renders in the browser with a product that has a primary image
- **THEN** an `<img>` element with `ngSrc` bound to the primary image URL is visible

#### Scenario: Image skipped during SSR
- **WHEN** the component renders on the server
- **THEN** no `<img>` element is emitted for the product image; the placeholder is shown instead

#### Scenario: Product has no images
- **WHEN** the product's `images` array is empty
- **THEN** the component displays a placeholder block with text in the active language instead of an image

#### Scenario: Image fails to load
- **WHEN** the primary image fails to load in the browser
- **THEN** the component replaces it with the translated placeholder

## ADDED Requirements

### Requirement: Badge from the database is displayed

The component SHALL display the product's `badge` text over the image when the product has one, and SHALL NOT render a badge element or reserve space for it when it does not.

#### Scenario: Product with a badge
- **WHEN** a product whose `badge` is "Edición limitada" is provided
- **THEN** the text "Edición limitada" is rendered over the top-left of the image

#### Scenario: Product without a badge
- **WHEN** a product whose `badge` is `null` is provided
- **THEN** no badge element is rendered

### Requirement: The card is not interactive

The component SHALL be presentational: it SHALL NOT render a purchase action, SHALL NOT use a pointer cursor and SHALL NOT be focusable.

#### Scenario: No action on the card
- **WHEN** a product is provided
- **THEN** the card contains no `<button>`, no `<a>` and no element with `tabindex`

## REMOVED Requirements

### Requirement: Availability badge reflects stock status
**Reason**: Every item on `/stock` is `available`, so the badge always says the same; its labels were fixed Spanish text outside the translation files, and the data source only returns available items.
**Migration**: Nothing renders the badge; the `stockStatus` input is removed. A page that needs a status brings its own text through the card's badge (`product.badge`).

### Requirement: Add-to-bag action
**Reason**: No page used `showAddBag` or listened to `addToBag`, and the label «AÑADIR AL CARRITO» was fixed Spanish text. The cart (change 7) defines its own action and design.
**Migration**: The `showAddBag` input and `addToBag` output are removed; change 7 re-introduces an action with translated text.

### Requirement: NEW badge
**Reason**: No page used `isNew`, and «NEW» was fixed English text; the database `badge` covers the use.
**Migration**: The `isNew` input is removed; use `product.badge`.
