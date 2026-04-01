# Personal portfolio — Álvaro Quijano-Angarita

Dark, professional portfolio for a biostatistics PhD candidate: **React (Vite)** front end, **Node (Express)** API, JWT-protected admin for posting **updates** (news items). Static CV content is served from `server/data/portfolio.json` (curated from your PDF-derived JSON in `docs/context/`).

## Local development

1. **Install dependencies** (root `postinstall` installs `server/` and `client/`):

   ```bash
   npm install
   ```

2. **Environment** — copy `server/.env.example` to `server/.env` and set:

   - `JWT_SECRET` — long random string (e.g. `openssl rand -hex 32`)
   - `ADMIN_PASSWORD` — password for `/admin`, or `ADMIN_PASSWORD_HASH` (bcrypt) for production

3. **Run API + Vite** (two processes):

   ```bash
   npm run dev
   ```

   - **Use the exact URL printed in the terminal** (usually `http://localhost:5173/`). Vite proxies `/api` to port 4000.
   - Frontend only (no API/admin): `npm run dev:client` — still open the URL Vite prints.
   - API only: `npm run dev:server` → [http://localhost:4000](http://localhost:4000)

### If localhost “is not available” or the page won’t load

1. **Confirm the dev server is running** — you must see `VITE ... ready` in the terminal after `npm run dev` or `npm run dev:client`. If nothing is listening, the browser will not connect.
2. **Port already in use** — if something else uses `5173` or `4000`, Vite may switch to another port (e.g. `5174`) and the API may fail with `EADDRINUSE`. Stop the other process, or use the URL Vite prints. On macOS you can find processes with: `lsof -iTCP:5173 -sTCP:LISTEN` and `lsof -iTCP:4000 -sTCP:LISTEN`.
3. **Cursor / remote / “Simple Browser”** — the dev server now binds to all interfaces (`host: true`). If the editor offers port forwarding, forward the port Vite shows and open that forwarded URL.

### Production build (served by Express)

```bash
npm run build
JWT_SECRET=... ADMIN_PASSWORD=... NODE_ENV=production npm start
```

Open [http://localhost:4000](http://localhost:4000).

## Admin

- Open `/admin`, sign in with the configured password, then create, edit, or delete **updates**. They appear under **Updates** on the home page.
- Tokens last 7 days (localStorage). Use a strong password and prefer `ADMIN_PASSWORD_HASH` on public servers.

## Deploying

Typical **single Node service** (Render, Railway, Fly.io, a VPS):

1. **Build command:** `npm install && npm run build`
2. **Start command:** `npm start`
3. **Environment variables:** `NODE_ENV=production`, `JWT_SECRET`, `ADMIN_PASSWORD` or `ADMIN_PASSWORD_HASH`, optional `CLIENT_ORIGIN` (your site URL for CORS), `PORT` if the host does not inject it.

**Persisting updates:** `server/data/updates.json` must survive redeploys. Mount a **persistent disk** (or use a small DB) and point the app at that path, or accept that updates reset unless you sync the file.

**HTTPS:** Terminate TLS at the platform; no extra app config required.

## API

| Method | Path | Auth |
|--------|------|------|
| GET | `/api/health` | No |
| GET | `/api/portfolio` | No |
| GET | `/api/updates` | No |
| POST | `/api/auth/login` | Body: `{ "password" }` → `{ token }` |
| POST | `/api/updates` | Bearer JWT |
| PUT | `/api/updates/:id` | Bearer JWT |
| DELETE | `/api/updates/:id` | Bearer JWT |

## Project layout

- `client/` — Vite + React app
- `server/` — Express, auth, portfolio JSON, updates JSON
- `server/data/portfolio.json` — public profile (edit in repo or replace via deploy artifact)
- `server/data/updates.json` — admin-managed posts (keep on persistent storage in production)
