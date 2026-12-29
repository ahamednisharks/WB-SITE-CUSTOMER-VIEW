# Admin panel

The bakery's admin panel: Angular 21, using the API in `../Backend`.

## Run it

1. Copy `.env.example` to `.env`.
2. In `../Backend/.env`, set `ADMIN_USERNAME` and `ADMIN_PASSWORD`. Then restart the backend.
3. With the backend running:

```bash
npm install
npm start          # http://localhost:4200
```

Keep the website running too (`../Frontend`), because the older photos are stored there.

## Other commands

```bash
npm test
npm run build      # to dist/
```

## How access works

The panel has one login, separate from the website's customer accounts. The backend checks the sign-in on every request. It lasts 12 hours, and 10 wrong attempts block signing in for 15 minutes. To change the password, edit `../Backend/.env` and restart the backend, which also signs everyone out.
