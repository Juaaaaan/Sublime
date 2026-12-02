## Purpose

Displays available stock items in a browsable catalogue grid, allowing visitors to see ready-to-purchase products and discover the custom commission option.

## Requirements

### Requirement: Stock page is accessible at /stock route

The system SHALL serve a stock catalogue page at the `/stock` URL path within the main layout.

#### Scenario: Direct navigation to /stock
- **WHEN** a visitor navigates to `/stock`
- **THEN** the system renders the stock catalogue page inside the site layout (header + footer)

#### Scenario: Route is prerendered for SSR
- **WHEN** the application builds for production
- **THEN** the `/stock` route SHALL be included in the prerender list

### Requirement: Stock page displays available items in a 4-column grid

The system SHALL fetch available stock items from the data source and render them as product cards in a responsive grid of 1 column on mobile, 2 from `sm`, 3 from `lg` and 4 from `xl`.

#### Scenario: Items displayed on load
- **WHEN** the stock page loads and available items exist
- **THEN** the system displays each item as a product card in a grid layout with 4 columns on desktop viewports (1200px container)

#### Scenario: Responsive column reduction
- **WHEN** the viewport is narrower than the desktop breakpoint
- **THEN** the grid SHALL show 3 columns at 1024px, 2 at tablet widths and 1 on mobile, with no horizontal scrolling

#### Scenario: Product card content
- **WHEN** a stock item is rendered
- **THEN** the product card SHALL display the product's primary image, name, collection (when it has one) and price, and the product's badge text when it has one

#### Scenario: Items keep their database order
- **WHEN** the data source returns several available items
- **THEN** the page SHALL show them in the order received, without filtering or reordering them

### Requirement: Stock page handles empty inventory

The system SHALL display a meaningful, translated empty state when no stock items are available, distinct from the error state.

#### Scenario: No available items
- **WHEN** the stock page loads successfully and zero items are available
- **THEN** the system displays an empty-state message indicating no pieces are currently in stock, in the active language

#### Scenario: Empty is not announced as an error
- **WHEN** the stock page loads successfully and zero items are available
- **THEN** the empty message SHALL NOT use `role="alert"` and the page SHALL NOT show the error message

### Requirement: Stock page shows loading state

The system SHALL indicate to the user that data is being fetched, visually and to assistive technology.

#### Scenario: Data is loading
- **WHEN** the stock page is fetching items from the data source
- **THEN** the system displays a skeleton placeholder grid hidden from assistive technology (`aria-hidden`)

#### Scenario: Loading is announced
- **WHEN** the page is fetching items after it has rendered in the browser
- **THEN** a persistent, visually hidden live region (`role="status"`) SHALL announce the loading message in the active language, and SHALL be empty on the server render

### Requirement: Stock page includes commission CTA

The system SHALL display a call-to-action section after the product grid encouraging visitors to request custom/commission pieces. The section SHALL be visible in every state (loading, ready, empty and error).

#### Scenario: CTA visible below grid
- **WHEN** the stock page renders in any state
- **THEN** a commission CTA section SHALL appear below the product grid with a heading, descriptive text, an action link and a decorative image with alternative text

#### Scenario: CTA links to contact
- **WHEN** a visitor interacts with the commission CTA action
- **THEN** the system SHALL navigate to the contact page (`/contacto`) or equivalent commission entry point

#### Scenario: CTA goes to the customization page
- **WHEN** a visitor interacts with the commission CTA action
- **THEN** the destination SHALL be the customization page (`/personaliza`), the commission entry point with the order form

#### Scenario: CTA is at least 44px tall
- **WHEN** the commission CTA action renders at any viewport width
- **THEN** its box SHALL be at least 44px tall and keyboard-focusable with a visible focus ring

### Requirement: Stock page reports a read failure distinctly

The system SHALL tell a failed read apart from an empty inventory.

#### Scenario: Read failure
- **WHEN** reading the available stock fails
- **THEN** the page SHALL show a translated error message with `role="alert"`, show no product cards and no empty-state message, and keep the commission CTA visible

#### Scenario: Failure leaves no stale items
- **WHEN** a read fails after a previous success was rendered
- **THEN** the page SHALL NOT keep showing the earlier items

### Requirement: Stock page has one heading and a coherent outline

The system SHALL render a single `<h1>` for the page and headings in order below it.

#### Scenario: Single h1
- **WHEN** the stock page renders in any state
- **THEN** the document SHALL contain exactly one `<h1>`, in the active language

#### Scenario: Heading order
- **WHEN** the page renders items
- **THEN** the product names SHALL be `<h3>` elements under an `<h2>` that labels the grid (visually hidden), and the commission CTA heading SHALL be an `<h2>`

### Requirement: Stock page text is translated and makes no unconfirmed claims

The system SHALL take every visible and accessible string of the page from the translation files (Spanish and English with the same keys), except the product data stored in the database, and SHALL NOT state delivery times, immediate delivery, readiness to ship or shipping promises.

#### Scenario: Language follows the visitor
- **WHEN** the active language is English
- **THEN** the heading, lead, states, call-to-action and image texts SHALL be in English and the document title and description SHALL follow the language

#### Scenario: No service claims
- **WHEN** any string of the page, its title or its description is inspected in either language
- **THEN** it SHALL NOT contain "entrega inmediata", "listo para envío", "24 horas", "immediate delivery", "ready to ship" or an equivalent time promise

### Requirement: Stock items are normalised like the rest of the catalogue

The system SHALL pass the product of every available stock item through the same normalisation as the other catalogue reads.

#### Scenario: Images ordered
- **WHEN** a product of an available item has several images
- **THEN** its images SHALL be ordered by `sort_order` before the page picks the primary image

#### Scenario: Missing badge
- **WHEN** a product of an available item has no badge in the database
- **THEN** its `badge` SHALL be `null`, not `undefined`

### Requirement: Stock page is covered by the server-render check

The system SHALL include `/stock` in the server-render smoke check with markers taken from the translation files, not from the database.

#### Scenario: Server render confirmed
- **WHEN** the server-render check runs against the production build
- **THEN** `/stock` SHALL be rendered by the server (not the client shell) and contain its heading and lead text
