# Configuration

The application and its database commands use the following environment
variables.

## Local setup

Copy the example file before starting the development server:

```bash
cp .env.example .env.local
```

The local file is ignored by Git. Listings, sign-in, migrations, and first-admin
setup require a reachable PostgreSQL database.

Remove `SEED_ADMIN_PASSWORD` from the environment after the first admin is
created.

## Environment variables

| Variable              | Used by                           | Value                                                                                  |
| --------------------- | --------------------------------- | -------------------------------------------------------------------------------------- |
| `DATABASE_URL`        | Application and database commands | PostgreSQL connection string. Use `sslmode=verify-full` with Neon.                     |
| `BETTER_AUTH_SECRET`  | Application                       | Secret used by Better Auth in production. Generate one with `openssl rand -base64 32`. |
| `BETTER_AUTH_URL`     | Application                       | Public site URL, such as `http://localhost:3000` locally.                              |
| `SEED_ADMIN_EMAIL`    | `db:seed`                         | Email for the first admin.                                                             |
| `SEED_ADMIN_PASSWORD` | `db:seed`                         | Password with 12 to 128 characters.                                                    |
| `SEED_ADMIN_NAME`     | `db:seed`                         | Optional display name. Defaults to `Admin`.                                            |

The required Bun version is pinned in [`mise.toml`](../mise.toml).

## Email

These turn on [visitor accounts](visitors.md). Without the first two, a
production site has none.

| Variable         | Value                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| `RESEND_API_KEY` | [Resend](https://resend.com) API key with sending access.                                              |
| `EMAIL_FROM`     | Sender on a domain verified in Resend, such as `Homely <hello@example.com>`.                           |
| `CRON_SECRET`    | Secret that authorizes the daily alert run. Without it no alerts are sent. Use `openssl rand -hex 32`. |

Links in emails start with `BETTER_AUTH_URL`.

## Photo storage

`BLOB_READ_WRITE_TOKEN` is optional. It lets staff upload listing photos to a
public [Vercel Blob](https://vercel.com/docs/vercel-blob) store. Create the
store under the Vercel project's Storage tab and connect it, which sets the
variable.

## Production checks

The server requires `BETTER_AUTH_SECRET` and `DATABASE_URL` when
`NODE_ENV=production`. `src/instrumentation-node.ts` checks them at startup and
exits when either is missing.

A Vercel production build checks the same variables in `next.config.ts`. A
Vercel preview needs neither to serve the public pages, which then show no
listings; signing in there needs both. `BETTER_AUTH_URL` is not validated, so
set it to the URL that users will visit.
