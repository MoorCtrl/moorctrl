# moorCtlr

### [🚀 Open the live app → moorctrl.rezn8.ai](https://moorctrl.rezn8.ai)

[![CI](https://github.com/MoorCtrl/moorctrl/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/MoorCtrl/moorctrl/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Open-source control plane for AI agents.** Define agents, skills, teams and visual workflows. Connect any model, tool or channel. Enforce least-privilege permissions, human approvals and audit.

**One Go binary · PostgreSQL · Next.js console**

[Docs](docs/architecture.md) · [API](docs/api.md) · [Configuration](docs/configuration.md) · [Security model](docs/security-model.md) · [Contributing](CONTRIBUTING.md)

![moorCtlr Command Centre](docs/screenshots/overview.png)

## What's inside

- **Agents & workflows** — agents, skills, AI teams, versioned visual workflows, approval gates and a permission simulator.
- **Models & tools** — any OpenAI-compatible endpoint, Anthropic, OpenRouter OAuth, local servers, custom HTTP tools and MCP servers.
- **Messaging** — Photon SMS/iMessage channels, contacts, shared inbox, approvals and playbooks.
- **Runtime & operations** — built-in runtime, memory, traces, jobs, events, audit log and embedded worker.
- **Organizations** — passwordless sign-in, optional passwords, Google OAuth, `/w/<slug>` workspace links and isolated tenant data.
- **Governance** — explicit AI permissions, scoped operator tabs, anti-escalation rules and fail-closed drafts.

## Screenshots

| Workflows & sequences | Tool Registry |
| --- | --- |
| ![Visual workflow sequence](docs/screenshots/workflows.png) | ![Tool Registry](docs/screenshots/tools.png) |
| Playbooks | Get started |
| ![Playbooks](docs/screenshots/playbooks.png) | ![Get started](docs/screenshots/onboarding.png) |

## Quick start

Requires Docker with Compose v2.

```bash
cp .env.example .env   # set secrets and credentials; optionally add a model key
docker compose up --build
```

Open **http://localhost:3000** and sign in. New accounts can use any email or username with the password blank. Bootstrap defaults are `User123` / `Password123` (local development only). For Google sign-in, set `MOORCTL_GOOGLE_CLIENT_ID` and `MOORCTL_GOOGLE_CLIENT_SECRET` and register `http://localhost:8080/api/auth/google/callback`.

- Console: http://localhost:3000
- API health: http://localhost:8080/api/health

> **Before exposing a deployment:** change the bootstrap password, set `MOORCTL_APP_ENV=production` and strong `MOORCTL_JWT_SECRET` / `MOORCTL_SECRET_KEY`, and restrict `MOORCTL_ALLOWED_ORIGINS`. See the [deployment checklist](docs/security-model.md#10-deployment-checklist).

## Local development

Requires Go 1.25+, Node.js 20+ and PostgreSQL 13+.

```bash
psql postgres -c "CREATE ROLE moorctl LOGIN PASSWORD 'moorctl';"
psql postgres -c "CREATE DATABASE moorctl OWNER moorctl;"
psql postgres -c "CREATE DATABASE moorctl_test OWNER moorctl;"
cp .env.example server/.env
cd server && go run .                          # terminal 1: API on :8080
cd admin && npm install && npm run dev         # terminal 2: console on :3000
```

## Configuration & development

All server settings use the `MOORCTL_` prefix; see [docs/configuration.md](docs/configuration.md) and [.env.example](.env.example). The console reads `NEXT_PUBLIC_API_URL` at build time.

```bash
make test               # Go unit tests
make test-integration   # PostgreSQL integration tests
make admin-build        # console type-check + production build
make build              # server binary + console bundle
make up                 # docker compose up --build
```

CI runs `go vet`, Go tests with PostgreSQL, the Next.js type-check and production build. See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.

## Security & license

Report vulnerabilities privately per [SECURITY.md](SECURITY.md); see [docs/security-model.md](docs/security-model.md) for the threat model and deployment checklist. [MIT](LICENSE) © moorCtlr contributors.
