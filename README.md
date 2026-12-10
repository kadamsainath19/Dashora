# DASHORA

**Freshness Meets Speed.** Dashora is a polished quick-commerce storefront demo for discovering neighbourhood groceries and placing a simulated 10-minute delivery order.

## Application overview

This React single-page application demonstrates a mobile-friendly shopping journey with category browsing, live search, a persistent cart, customer profiles and a validated demo checkout. Catalogue, inventory and demo orders are served by a local Express API backed by SQLite; user profiles remain a browser-only demo.

## Technology

- React 18, JavaScript and Vite
- React Router for page navigation
- Custom CSS for responsive layouts and motion
- Framer Motion for subtle UI transitions
- Lucide React icons
- Browser localStorage for cart persistence
- Browser-only demo profiles (no password or backend)
- Express 5 API and Node.js built-in SQLite storage for catalogue, inventory and orders

## Project structure

```text
src/
  components/   Reusable header, footer, cards, cart and order summary
  context/      Persistent cart and local demo profile state
  pages/        Home, account, profile, checkout, admin and order confirmation
  services/     Frontend API client
  data.js       Seed product and category catalogue
  App.jsx       Application routes and shared layout
  main.jsx      React entry point
  styles.css    Responsive application styling
server/         Express REST API and SQLite setup
test/           API integration tests
```

## Getting started

Install Node.js 22.13 or newer, then from the project directory install dependencies:

```bash
npm install
```

Start the API and frontend in separate terminals:

```bash
npm run dev:api
npm run dev
```

The API listens on `http://localhost:3001`; Vite serves the app at `http://localhost:5173` and proxies `/api` requests to it. The SQLite database is created at `data/dashora.sqlite` and is ignored by Git. Set `DATABASE_PATH` or `PORT` to override the local defaults.

The local admin dashboard is at `http://localhost:5173/admin`. It intentionally has no authentication and is for local demonstration only; do not expose the API or admin page publicly or use it for production data.

API routes include `GET/POST /api/products`, `PUT/DELETE /api/products/:id`, `PATCH /api/products/:id/inventory`, `GET/POST /api/orders`, and `PATCH /api/orders/:id/status`. Product removal archives the item so existing order history remains intact. Creating an order checks current prices and stock in a transaction; cancelling an order restores its stock once.

Run API integration tests and create a production frontend build with:

```bash
npm test
npm run build
```

## MVP features

- DASHORA branding and responsive home page
- Product categories, 24 seeded products, live catalogue loading and immediate name/category search
- Cart drawer with quantity controls, removal, totals and localStorage persistence
- Demo account registration, returning-user recognition by email, profile editing and sign-out
- Signed-in profile details prefill checkout
- Checkout form validation, server-backed demo orders and demo order confirmation with unique order ID
- Express REST API for product CRUD, inventory adjustments, order creation and order status management
- Admin catalogue, stock and order management dashboard
- Real product photography served by Unsplash; an image fallback is provided

## Current limitations

Profiles remain stored in browser localStorage, with no passwords, server verification, secure sessions or cross-device sync; do not enter sensitive personal information. The admin interface and API have no authentication or authorization and are not suitable for deployment to a public network. Orders, catalogue and inventory are stored in local SQLite; checkout does not charge or create a real delivery. The location selector, contact details, delivery ETA and free delivery are demonstration content. Product photos require an internet connection.

## Future roadmap

Keep future work isolated from this MVP: production authentication and admin authorization, order tracking, payment integration, recommendations, and delivery management.

## Suggested branch strategy

This work is isolated on the `backend` feature branch; keep future work on separate feature branches and merge independently after review:

```text
feature/user-authentication
backend
feature/order-tracking
feature/payment-integration
feature/recommendation-system
feature/delivery-management
```
