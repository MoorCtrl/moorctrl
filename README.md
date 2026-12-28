# moorctrl

### [🚀 Open the live app → moorctrl.rezn8.ai](https://moorctrl.rezn8.ai)

[![CI](https://github.com/MoorCtrl/moorctrl/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/MoorCtrl/moorctrl/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Open-source control plane for AI agents.** Define agents, skills, teams and visual workflows. Connect any model, tool or channel. Enforce least-privilege permissions, human approvals and audit.

**One Go binary · PostgreSQL · Next.js console**

[Docs](docs/architecture.md) · [API](docs/api.md) · [Configuration](docs/configuration.md) · [Security model](docs/security-model.md) · [Contributing](CONTRIBUTING.md)


## What's inside

- **Agents & workflows** — agents, skills, AI teams, versioned visual workflows, approval gates and a permission simulator.
- **Models & tools** — any OpenAI-compatible endpoint, Anthropic, OpenRouter OAuth, local servers, custom HTTP tools and MCP servers.
- **Messaging** — Photon SMS/iMessage channels, contacts, shared inbox, approvals and playbooks.
- **Runtime & operations** — built-in runtime, memory, traces, jobs, events, audit log and embedded worker.
- **Organizations** — passwordless sign-in, optional passwords, Google OAuth, `/w/<slug>` workspace links and isolated tenant data.
- **Governance** — explicit AI permissions, scoped operator tabs, anti-escalation rules and fail-closed drafts.

## Screenshots

| | |
| --- | --- |
| <img src="docs/screenshots/overview.png" alt="moorctrl Command Centre" width="100%"><br>**Command Centre** — runtime health, providers, agents, workflows, approvals and recent activity in one view. | <img src="docs/screenshots/workflow-overview.png" alt="Workflow overview" width="100%"><br>**Workflow overview** — publish checks, assignment, signals summary and version history for a workflow. |
| <img src="docs/screenshots/workflows.png" alt="Visual workflow sequence" width="100%"><br>**Workflows & Sequences** — compose stages, agents, teams and approval gates on a visual canvas. | <img src="docs/screenshots/workflow-signals.png" alt="Workflow Signals" width="100%"><br>**Signals** — choose which inbound events a workflow listens for and inspect recent signal telemetry. |
| <img src="docs/screenshots/tools.png" alt="Tool Registry" width="100%"><br>**Tool Registry** — inspect built-in tools and connect custom HTTP tools or remote MCP servers. | <img src="docs/screenshots/playbooks.png" alt="Playbooks" width="100%"><br>**Playbooks** — install starter templates, run sequences and follow durable playbook runs. |
| <img src="docs/screenshots/onboarding.png" alt="Get started" width="100%"><br>**Get started** — the seven-step setup wizard for model connections, channels, team, contacts and organizations. | <img src="docs/screenshots/providers.png" alt="Model Providers" width="100%"><br>**Model Providers** — connect any OpenAI-compatible or Anthropic endpoint, discover models and probe health. |
| <img src="docs/screenshots/channels.png" alt="Connect SMS / iMessage" width="100%"><br>**Channels** — connect Photon for SMS and iMessage with encrypted credentials and a generated webhook URL. | <img src="docs/screenshots/jobs-events.png" alt="Jobs & Events" width="100%"><br>**Jobs & Events** — inspect the durable event and job queues, retry failures and replay events. |
| <img src="docs/screenshots/security.png" alt="Policies & Permissions" width="100%"><br>**Policies & Permissions** — manage operator tabs, evaluate AI permissions and simulate authorization decisions. |  |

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

## Run it with your AI agent

Copy this into Claude Code, Codex, Cursor or another coding agent:

```text
Clone https://github.com/MoorCtrl/moorctrl, read README.md and docs/configuration.md, then set up and run moorctrl locally with Docker Compose. Create .env from .env.example, generate strong MOORCTL_JWT_SECRET and MOORCTL_SECRET_KEY values, keep the local bootstrap login User123 / Password123, and start `docker compose up --build -d`. Wait for http://localhost:8080/api/health to return ok, verify http://localhost:3000 loads, and report the URLs, credentials and any blockers. Do not commit .env or secrets.
```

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

Report vulnerabilities privately per [SECURITY.md](SECURITY.md); see [docs/security-model.md](docs/security-model.md) for the threat model and deployment checklist. [MIT](LICENSE) © moorctrl contributors.
