# townnext-admin-web

The `admin_web` app of TownNext (Next.js on Cloudflare Workers through OpenNext).
Specs and decisions live in the docs repository `townnext` (`docs/specs/`).

## Run locally

```sh
cp .dev.vars.example .dev.vars   # never committed
npm ci
npm run dev                      # http://localhost:3002
npm test
```

The API comes from `townnext-backend` (`make dev-api`, http://127.0.0.1:8080). Set `API_BASE_URL` and `INTERNAL_KEY` in `.dev.vars` to match its `.env`.

`lib/shared/` is an identical copy in the three web repositories (D-084).
