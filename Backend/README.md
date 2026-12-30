# Backend

The API for The Wonder Bakery website: Node.js, Express, TypeScript and PostgreSQL. The menu, prices and offers live in the database, and the website in `../Frontend` reads them from `GET /api/site`.

## First-time setup

You need Node.js 20.12 or newer and a running PostgreSQL server.

1. Copy `.env.example` to `.env` and replace `YOUR_PASSWORD` with your PostgreSQL password.
2. Run:

```bash
npm install
npm run db:setup   # creates the database and tables, loads the starting menu
npm run dev        # http://localhost:4000
```

`db:setup` is safe to run again. It applies new files in `migrations/` and never overwrites menu data. The API also applies new migrations each time it starts.

## Changing the menu

Edit the tables in pgAdmin or `psql`. For example:

```sql
UPDATE menu_items SET price = 720 WHERE id = 'red-velvet';
UPDATE menu_items SET is_available = false WHERE id = 'plum-cake';
UPDATE offers SET is_active = false WHERE kind = 'main';
```

With `npm run dev` running in `Frontend`, refresh the page to see the change. The live site is static, so it changes on the next build.

`seed/site.json` is only the starting data. Editing it does not change an existing database.

## Endpoints

| Endpoint | Returns |
|---|---|
| `GET /api/site` | Active categories with available items, favourites, and active offers |
| `GET /api/health` | `{"status":"ok"}` when the database is reachable |
| `POST /api/auth/login` | Creates or refreshes the customer: `{ customer, isNew }` |
| `GET /api/me` | The signed-in customer |
| `PATCH /api/me` | Saves `name`, `phone` (10 digits, or `null` to remove it), or both |
| `POST /api/me/addresses` | Saves a delivery address: `{ area, address, landmark }`, all required, 10 at most |
| `PUT /api/me/addresses/:id` | Replaces an address |
| `PUT /api/me/addresses/:id/default` | Makes it the default |
| `DELETE /api/me/addresses/:id` | Removes it; if it was the default, the oldest one left takes over |
| `GET /api/me/orders` | The customer's own orders, newest first, 50 at a time: `{ orders, hasMore }`. `?before=<order number>` gives the next page |
| `POST /api/me/orders` | Saves an order: `{ requestId, addressId, items: [{ id, quantity }] }`. Answers `{ order }` |

The other `/api/me` endpoints answer `{ customer }`, including `addresses` with the default first.

## Orders

An order is saved in `orders` and `order_items` with a copy of the customer's details and the item names and prices, so later changes never alter it. Prices come from the database, not from the website. `requestId` is a random ID the website makes for each order; sending the same one again returns the saved order instead of a second one.

Each order has a `status`: `new`, then `confirmed` or `rejected` from the admin panel (`PATCH /api/admin/orders/:id`). A confirmed order can still be rejected, but a rejected one stays rejected.

## Admin panel

`../Admin-panel` uses the endpoints under `/api/admin`. It has its own login, `ADMIN_USERNAME` and `ADMIN_PASSWORD`, which has nothing to do with customer accounts. A sign-in lasts 12 hours, and changing the username or password signs everyone out. Restart the API after changing them. `ADMIN_ORIGIN` is the panel's address.

Uploaded photos are saved in `uploads/` and served at `/uploads/...`. That folder is not in git, so back it up along with the database.

## Sign-in

The customer endpoints (`/api/auth/login` and everything under `/api/me`) need an `Authorization: Bearer <Firebase ID token>` header. The API checks the token against Google's public keys, so it needs only `FIREBASE_PROJECT_ID` and no service account key. Only Google sign-ins are accepted. While `FIREBASE_PROJECT_ID` is empty these endpoints answer 503 and the menu works as usual.

`FRONTEND_ORIGIN` is the customer website allowed to call the API from a browser.

A customer's phone number is an unverified contact detail. Never use it to sign someone in or to find an account.

## Other commands

```bash
npm test           # uses separate databases ending in _test
npm run typecheck
npm run build      # compiles to dist/, then `npm start` runs it
```
