# Homely

Homely is a real-estate site for people who browse homes and for staff who
manage access to the site. It serves public property and blog pages and a
protected staff dashboard. Property content lives in the source tree; the
database stores authentication and staff records.

## Get started

Install [mise](https://mise.jdx.dev), which provides the tools that
[`mise.toml`](mise.toml) pins. Install them and the locked dependencies, create
the local environment file, and start the development server:

```bash
mise install
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the public site. To
use sign-in or create the first staff account, configure PostgreSQL and the
authentication variables in the [configuration guide](docs/configuration.md),
then follow the [authentication guide](docs/auth.md#the-first-admin).

## Features

- Public pages for properties, property categories, and a Markdown blog.
- Light and dark themes.
- A staff dashboard where an admin creates, bans, and resets staff accounts.

## Documentation

- [Architecture](docs/architecture.md) maps routes, modules, and data ownership.
- [Manual](docs/readme.md) links configuration, deployment, and authentication.
- [Contributing](.github/CONTRIBUTING.md) lists the checks for changes.
