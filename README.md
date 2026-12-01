# Stock & Co — Grocery Inventory Management Demo

A **frontend-only** inventory management demo for a fictional grocery store. No backend,
no database server, no auth — all data lives in the browser's `localStorage` and is
seeded with 25 realistic products on first load.

Built as a portfolio piece with React 18, Vite, and Tailwind CSS.

## Quick Start

```bash
npm install
npm run dev
```

Then open the printed URL (default <http://localhost:5173>).

| Route     | Purpose                                        |
| --------- | ---------------------------------------------- |
| `/`       | Customer shop                                  |
| `/orders` | Customer order history                         |
| `/admin`  | Inventory admin panel (no login, by design)    |

## Features

### Customer shop (`/`)
- Responsive product grid (4 / 3 / 2 columns) with hover-zoom images
- Live search with a suggestion dropdown
- Category filter + sort (Featured, Price ↑↓, Name A–Z) with a live result count
- Product detail modal: description, SKU, "Best before" date, quantity stepper
- Stock badges: **In Stock** (>5), **Only X left!** (1–4), **Out of Stock** (0, disabled button)
- Slide-in cart drawer with quantity steppers, line subtotals, and remove
- Two-step checkout: mock payment form → order confirmation receipt
- Checkout decrements real stock, saves the order, and clears the cart
- Order history page with per-order "Completed" status badge
- Dark mode by default, with a light/dark toggle persisted to `localStorage`

### Admin panel (`/admin`)
- Product table with thumbnails, color-coded stock, and effective prices
- Add/Edit modal with client-side validation (required: name, price, quantity)
- Auto-generated EAN-13 barcodes and image URLs when left blank
- Delete with confirmation dialog
- One-click **+10** quick restock per row

## Tech Stack

- **React 18 + Vite** — app shell and build tooling
- **React Router v6** — client-side routing
- **Tailwind CSS** (class-based dark mode) — styling
- **React Context API** — `ProductContext`, `CartContext`, `ThemeContext`
- **lucide-react** — icons · **react-hot-toast** — notifications
- **localStorage** — persistence under keys `stockco_products`, `stockco_cart`,
  `stockco_orders`, `stockco_theme`

## Project Structure

```
src/
├── components/        # Header, ProductCard, ProductModal, CartDrawer,
│                      # CheckoutModal, ProductFormModal, Modal, …
├── context/           # ProductContext, CartContext, ThemeContext
├── data/seedProducts.js
├── pages/             # Shop (/), Orders (/orders), Admin (/admin)
└── utils/             # format.js (Intl currency/date), storage.js, product.js
```

## Notes

- Product images use `https://source.unsplash.com/300x300/?{name}`. Unsplash has
  sunset the Source service, so images may fail to resolve — every `<img>` falls
  back to a local SVG placeholder (`public/placeholder.svg`) via an `onError`
  handler. To use live photos, point `buildImageUrl()` in
  `src/utils/product.js` at another provider (e.g. `https://loremflickr.com/300/300/{query}`).
- To reset the demo data, clear the `stockco_*` keys in your browser's DevTools
  (Application → Local Storage) and reload.
