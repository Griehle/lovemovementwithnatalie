# Love Movement with Natalie

Website and CMS for Love Movement with Natalie, built on the [Payload CMS website template](https://github.com/payloadcms/payload/tree/main/templates/website). Payload (admin panel + API) and the Next.js front-end run together in a single app.

## Stack

- [Payload CMS](https://payloadcms.com) 3.90.2
- [Next.js](https://nextjs.org) 16 (App Router) + React 19
- PostgreSQL via `@payloadcms/db-postgres`
- Tailwind CSS 4 + shadcn/ui
- Lexical rich-text editor
- Payload plugins: SEO, Search, Redirects, Form Builder, Nested Docs
- [Bun](https://bun.sh) as the package manager / runtime

## Prerequisites

- [Bun](https://bun.sh) 1.x
- Node.js 20.9+ (Next.js runs on Node)
- A running PostgreSQL server (local Herd/Homebrew Postgres works)

## Setup

1. Install dependencies:

   ```sh
   bun install
   ```

2. Create the database (skip if it already exists):

   ```sh
   createdb lovemovementwithnatalie
   ```

3. Create your `.env` from the example and fill it in (see [Environment variables](#environment-variables)):

   ```sh
   cp .env.example .env
   ```

4. Start the dev server:

   ```sh
   bun dev
   ```

5. Open `http://localhost:3000/admin` and create the first admin user. The site itself is at `http://localhost:3000`.

On first run in development, the Postgres adapter pushes the schema to the database automatically.

## Environment variables

Configured in `.env` (git-ignored). `.env.example` is the committed template.

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Postgres connection string, e.g. `postgresql://user@127.0.0.1:5432/lovemovementwithnatalie`. Note: `.env.example` defaults to a MongoDB URL; use the Postgres one. |
| `PAYLOAD_SECRET` | Yes | Secret used to encrypt JWT tokens. Use a long random value. |
| `NEXT_PUBLIC_SERVER_URL` | Yes | Public base URL of the site, no trailing slash. Used for CORS, links, sitemaps and previews. `http://localhost:3000` locally. |
| `CRON_SECRET` | Yes | Authenticates requests to the jobs/cron endpoint (scheduled publishing). |
| `PREVIEW_SECRET` | Yes | Validates draft preview requests. |
| `VERCEL_PROJECT_PRODUCTION_URL` | No | Set automatically on Vercel; used as a fallback for the site URL. |

Generate a random secret with:

```sh
openssl rand -hex 32
```

Never commit `.env`. Use different secrets for each environment.

## Development workflow

### Scripts

Run with `bun run <script>` (or `bun dev` for the dev server).

| Script | Purpose |
| --- | --- |
| `dev` | Start the dev server (`http://localhost:3000`). |
| `build` | Production build (also generates the sitemap via `postbuild`). |
| `start` | Serve the production build. |
| `lint` / `lint:fix` | Run ESLint (optionally with auto-fix). |
| `generate:types` | Regenerate `src/payload-types.ts` from the Payload config. |
| `generate:importmap` | Regenerate the admin import map after adding custom admin components. |
| `payload` | Run the Payload CLI (e.g. `bun run payload migrate`). |
| `test:int` | Vitest integration tests. |
| `test:e2e` | Playwright end-to-end tests. |

Note: `test`, `dev:prod`, `ii` and `reinstall` are written for pnpm in the template's `package.json`. With Bun, run `test:int` and `test:e2e` individually, or install pnpm.

### Project layout

- `src/payload.config.ts`: main Payload configuration (database, plugins, collections, globals).
- `src/collections/`: Pages, Posts, Media, Categories, Users.
- `src/globals/`: Header and Footer.
- `src/blocks/`: layout builder blocks (Hero, Content, Media, Call To Action, Archive, Form).
- `src/app/(frontend)/`: the public Next.js site.
- `src/app/(payload)/`: the Payload admin panel and API routes.
- `src/payload-types.ts`: generated types. Do not edit by hand.

### Changing the schema

1. Edit collections, globals or blocks under `src/`.
2. In development the Postgres adapter pushes schema changes automatically (`push: true`).
3. Run `bun run generate:types` to update TypeScript types.
4. Before deploying schema changes to a real database, create and commit a migration:

   ```sh
   bun run payload migrate:create
   ```

   On the server, after building and before starting:

   ```sh
   bun run payload migrate
   ```

If a database holds production data, set `push: false` in the Postgres adapter config so schema changes only happen through migrations.

### Content features

- **Drafts and live preview**: pages and posts are draft-enabled; use the preview buttons in the admin panel (requires `PREVIEW_SECRET`).
- **On-demand revalidation**: publishing content revalidates the affected front-end pages.
- **Scheduled publishing**: handled by the Payload jobs queue (requires `CRON_SECRET`).
- **Redirects, SEO and search**: managed from the admin panel via plugins.
- **Seeding demo content**: use the "seed database" link in the admin dashboard. This is destructive: it drops and recreates the current database content, so only use it on a fresh or disposable database.

### Email

No email adapter is configured. Emails (e.g. password resets, form notifications) are written to the console until one is added. See the [Payload email docs](https://payloadcms.com/docs/email/overview).

## Production

```sh
bun run build
bun run payload migrate   # if you have migrations
bun run start
```

Deploy as any Node.js/Next.js app (VPS, Vercel, Coolify, etc.). Set all required environment variables on the host, with `NEXT_PUBLIC_SERVER_URL` pointing at the public URL. See the [Payload deployment docs](https://payloadcms.com/docs/production/deployment).

## Docker

A `Dockerfile` and `docker-compose.yml` from the template are included. They use the `.env` in the project root. Review them before use, as they target the template's default database setup.

## Troubleshooting

- **Admin panel can't connect to the database**: check that Postgres is running (`pg_isready`) and `DATABASE_URL` includes the database name.
- **Port 3000 in use**: run `bun dev -p 3001` and update `NEXT_PUBLIC_SERVER_URL` to match.
- **Type errors after editing collections**: run `bun run generate:types`.
