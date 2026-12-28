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

`db:setup` is safe to run again. It applies new files in `migrations/` and never overwrites menu data.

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

## Other commands

```bash
npm test           # uses a separate <database>_test database
npm run typecheck
npm run build      # compiles to dist/, then `npm start` runs it
```
