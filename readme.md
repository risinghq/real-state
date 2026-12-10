# Homely

Homely is a website template for real estate companies that work in Spanish,
English, or both. It serves public property and blog pages and a protected staff
dashboard. The database stores listings and staff accounts; posts live in the
source tree.

## Get started

Install [mise](https://mise.jdx.dev), which provides the tools that
[`mise.toml`](mise.toml) pins. Install them and the locked dependencies, create
the local environment file. Set `DATABASE_URL` in it to a PostgreSQL database,
then apply the migrations and start the development server:

```bash
mise install
bun install --frozen-lockfile
cp .env.example .env.local
bun run db:migrate
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the public site. To
use sign-in or create the first staff account, set the authentication variables
in the [configuration guide](docs/configuration.md), then follow the
[authentication guide](docs/auth.md#the-first-admin).

## Features

- Public pages for properties, property categories, and a Markdown blog.
- [Search and filters](docs/listings.md#search) with links that can be shared.
- Favorite listings, saved without an account.
- [Visitor accounts](docs/visitors.md) with saved searches and email alerts.
- Spanish and English, each with its own URLs.
- One [configuration file](docs/customization.md) for the company's details.
- Light and dark themes.
- Privacy and cookie pages, and
  [legal details](docs/customization.md#legal-pages) for the footer.
- A staff dashboard to add and edit [listings](docs/listings.md).
- [Enquiries](docs/enquiries.md) saved to the dashboard, and a WhatsApp button
  on each listing.
- Staff accounts that an admin creates, bans, and resets.

## Documentation

- [Architecture](docs/architecture.md) maps routes, modules, and data ownership.
- [Manual](docs/readme.md) links configuration, deployment, and authentication.
- [Contributing](.github/CONTRIBUTING.md) lists the checks for changes.
