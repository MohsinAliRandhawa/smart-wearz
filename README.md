# Smart Wearz — Full-Stack Hoodies E-Commerce Store

A complete, production-deployed e-commerce store for **Smart Wearz**, a
single-seller premium hoodies brand in Pakistan. Built end to end — storefront,
admin panel, database, image hosting and deployment — and live at
**[smart-wearz.vercel.app](https://smart-wearz.vercel.app)**.

![Smart Wearz storefront](docs/screenshots/home.png)

## Highlights

- **Storefront** — animated 3D hero with colour swatches, shop with filters
  (category, size, colour, price), fuzzy search that understands plurals and
  small typos, sort, wishlist, and product pages with swipeable picture
  galleries that loop round-robin.
- **Cart & checkout** — guest Cash-on-Delivery checkout, per-product delivery
  charges (including free delivery), quantity controls everywhere, Buy Now
  that goes straight to checkout without touching the cart, and order
  tracking by phone number.
- **Admin panel** — secure username/password login with lockout after repeated
  wrong attempts, product management with multiple picture uploads
  (Cloudinary), sizes/colours/stock variants, order management with status
  editing, and store settings.
- **Dark mode** — day theme by default for every visitor, dark theme only via
  the toggle, with careful contrast fixes across badges, menus and cards.
- **Mobile-first polish** — glassmorphism pop-up menus, two products per row,
  thumb-friendly controls, and a WhatsApp contact button with a fallback
  message for browsers that block WhatsApp links.
- **Transactional integrity** — checkout runs in a database transaction with
  idempotency keys and stock checks; cancelling an order restores stock.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components + Server Actions) |
| Language | TypeScript (strict) |
| UI | React 19, Tailwind CSS 4, Lucide icons |
| Production database | Firebase Firestore (via firebase-admin) |
| Local database | Prisma + SQLite |
| Image hosting | Cloudinary (unsigned upload preset) |
| Hosting | Vercel |
| Validation | Zod |

The data layer has two interchangeable implementations behind one interface:
Firestore in production (when `FIREBASE_SERVICE_ACCOUNT_JSON` is set) and
Prisma/SQLite for local development, so the whole store runs offline on a
laptop with zero cloud setup.

## Screenshots

| Shop | Product page |
| --- | --- |
| ![Shop](docs/screenshots/shop.png) | ![Product](docs/screenshots/product.png) |

## Run locally

Requires Node.js 20.9+.

```bash
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

Then open http://localhost:3000. Demo products are seeded automatically for
local testing.

## Production deployment

1. Create a Firebase project with Firestore and download a service-account key.
2. Deploy to Vercel and set the environment variables from `.env.example`
   (service-account JSON, admin credentials, session secret, WhatsApp number,
   site URL). Secrets live only in the hosting provider's environment
   settings — never in this repository.
3. Seed demo products once with `npm run seed:firestore` if needed.

## Project structure

```
app/            Routes: storefront, checkout, admin panel, API
components/     Store and admin UI components
lib/            Data layer (Firestore + Prisma), auth, validation, WhatsApp
prisma/         Local database schema and seed
scripts/        Firestore seeding and mapping checks
public/         Logo and static assets
```

## Author

**Mohsin Ali** — Computer Science student at the University of Narowal,
building full-stack products with a focus on cloud infrastructure, networking
and security.

- Portfolio: [mohsinalirandhawa.vercel.app](https://mohsinalirandhawa.vercel.app)
- LinkedIn: [linkedin.com/in/mohsinalirandhawa](https://linkedin.com/in/mohsinalirandhawa)
