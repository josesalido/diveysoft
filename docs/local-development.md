# Local Development

## Requirements

- Node.js 24.
- pnpm 11.
- Docker Desktop running.

## Install

```bash
pnpm install
```

## Supabase Local

Start the full local Supabase stack through the CLI:

```bash
pnpm supabase:start
```

Useful local URLs:

- API: `http://127.0.0.1:54321`
- Studio: `http://127.0.0.1:54323`
- Mailpit: `http://127.0.0.1:54324`
- Database: `postgresql://postgres:postgres@127.0.0.1:54322/postgres`

Stop Supabase:

```bash
pnpm supabase:stop
```

## Web App

Run the private app locally:

```bash
pnpm dev
```

The app runs at `http://localhost:3000`.

For testing from a phone or another device on the same local network, the web dev server is configured to listen on `0.0.0.0`. Use the Mac local IP:

```bash
ipconfig getifaddr en0
```

Then open `http://<local-ip>:3000`, for example `http://192.168.1.16:3000`.

`apps/web/next.config.ts` automatically allows the current local IPv4 addresses as Next.js development origins. If a fixed custom origin is needed, set `NEXT_ALLOWED_DEV_ORIGINS` as a comma-separated list.

## API

Run the local API:

```bash
pnpm api:dev
```

The API runs at `http://localhost:3001`.

Current local endpoints:

- `GET /health`
- `GET /api/role-colors`
- `GET /api/roles?centerId=00000000-0000-4000-8000-000000000001`
- `POST /api/roles`
- `PUT /api/roles/:id`
- `DELETE /api/roles/:id?centerId=...`

## Landing App

Run the static marketing landing locally:

```bash
PATH=/Users/joseantoniosalidomoriel/.nvm/versions/node/v24.14.0/bin:$PATH pnpm landing:dev
```

The landing runs at `http://localhost:3003`. It is a separate static Next app in `apps/landing`.

## Template Reference

The original TailwindAdmin template is stored in `_templates/tailwind-admin-nextjs`.
Do not edit it. Use it as the source of truth for layout and UI patterns before building equivalent screens in `apps/web`.

Run the untouched template as a local visual reference on port `3002`:

```bash
cd _templates/tailwind-admin-nextjs
PATH=/Users/joseantoniosalidomoriel/.nvm/versions/node/v24.14.0/bin:$PATH npm run dev -- -p 3002
```

The reference template runs at `http://localhost:3002`. It is only for consultation; keep app development in `apps/web` on `http://localhost:3000`.
