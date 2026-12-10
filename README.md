# DASHORA

**Freshness Meets Speed.** Dashora is a polished quick-commerce storefront demo for discovering neighbourhood groceries and placing a simulated 10-minute delivery order.

## Application overview

This React single-page application demonstrates a mobile-friendly shopping journey with category browsing, live search, a persistent cart, customer profiles and a validated demo checkout. It uses local mock data only; the user-auth feature is a browser-only demo and is not secure authentication.

## Technology

- React 18, JavaScript and Vite
- React Router for page navigation
- Custom CSS for responsive layouts and motion
- Framer Motion for subtle UI transitions
- Lucide React icons
- Browser localStorage for cart persistence
- Browser-only demo profiles (no password or backend)

## Project structure

```text
src/
  components/   Reusable header, footer, cards, cart and order summary
  context/      Persistent cart and local demo profile state
  pages/        Home, account, profile, checkout and order confirmation
  data.js       Local product and category catalogue
  App.jsx       Application routes and shared layout
  main.jsx      React entry point
  styles.css    Responsive application styling
```

## Getting started

Install Node.js LTS, then from the project directory run:

```bash
npm install
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173`). Create a production build with:

```bash
npm run build
```

## MVP features

- DASHORA branding and responsive home page
- Product categories, 24 sample products and immediate name/category search
- Cart drawer with quantity controls, removal, totals and localStorage persistence
- Demo account registration, returning-user recognition by email, profile editing and sign-out
- Signed-in profile details prefill checkout
- Checkout form validation and demo order confirmation with unique order ID
- Real product photography served by Unsplash; an image fallback is provided

## Current limitations

All catalogue, profile and checkout data is local and illustrative. Demo profiles are stored in this browser's localStorage, with no passwords, server verification, secure sessions or cross-device sync; do not enter sensitive personal information. The location selector, contact details, delivery ETA and free delivery are demonstration content. Checkout does not charge or create a real delivery. Product photos require an internet connection.

## Future roadmap

Keep future work isolated from this MVP: production authentication and backend APIs/database, admin and inventory dashboard, order tracking, payment integration, recommendations, and delivery management.

## Suggested branch strategy

Start each feature from `main` and merge independently after review:

```text
feature/user-authentication
feature/backend-api
feature/admin-dashboard
feature/order-tracking
feature/payment-integration
feature/recommendation-system
feature/delivery-management
```
