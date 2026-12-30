# The Wonder Bakery

```
WB-site
├── Frontend      Next.js website (static export)
├── Admin-panel   Angular panel for the menu and orders
└── Backend       Express + PostgreSQL API for both
```

## Run it

Set up the database once by following [Backend/README.md](Backend/README.md). Then use two terminals, backend first:

```bash
cd Backend
npm run dev        # http://localhost:4000
```

```bash
cd Frontend
npm install
npm run dev        # http://localhost:3000
```

The admin panel runs at http://localhost:4200; see [Admin-panel/README.md](Admin-panel/README.md).

Netlify settings are in `netlify.toml`, which builds from `Frontend`. The build needs `API_URL`; see [Frontend/README.md](Frontend/README.md).
