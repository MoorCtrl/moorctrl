# Configuration

All server settings use the `MOORCTL_` prefix. See [.env.example](../.env.example) for a copy-paste template.

## Server and authentication

| Variable | Default | Description |
| --- | --- | --- |
| `MOORCTL_ADDR` | `:8080` | Listen address for the API server. |
| `MOORCTL_APP_ENV` | `development` | Set to `production` to require a stable `MOORCTL_JWT_SECRET`. |
| `MOORCTL_DATABASE_URL` | local `moorctl` database | PostgreSQL connection string. |
| `MOORCTL_JWT_SECRET` | ephemeral in development | HS256 signing secret (16+ chars). Required in production. |
| `MOORCTL_SECRET_KEY` | fallback to JWT secret / generated key | Encrypts saved provider API keys and tool headers (AES-256-GCM). Set a dedicated value in production. |
| `MOORCTL_TOKEN_TTL_HOURS` | `12` | Access token lifetime. |
| `MOORCTL_ADMIN_EMAIL` / `MOORCTL_ADMIN_PASSWORD` | — | First-boot super admin username/email and password, used only when no operators exist. Password minimum 8 characters. |
| `MOORCTL_ADMIN_URL` | `http://localhost:3000` | Console origin used for OAuth post-login redirects and allowlisting. |
| `MOORCTL_ALLOWED_ORIGINS` | `http://localhost:3000` | Comma-separated CORS allowlist (or `*`). |
| `MOORCTL_GOOGLE_CLIENT_ID` / `MOORCTL_GOOGLE_CLIENT_SECRET` | empty | Google OAuth 2.0 web client credentials. Enables **Continue with Google** when both are set. |
| `MOORCTL_GOOGLE_REDIRECT_URL` | `http://localhost:8080/api/auth/google/callback` | Google OAuth callback URL; must match an Authorized redirect URI in Google Cloud. |
| `MOORCTL_SEED_DEMO` | `false` | Seed the starter workspace once if no agents exist. Docker Compose defaults this to `true` when unset. |

## Model providers and runtime

| Variable | Default | Description |
| --- | --- | --- |
| `MOORCTL_LLM_BASE_URL` | `https://api.openai.com/v1` | Environment fallback provider base URL (used only when no provider connection exists). |
| `MOORCTL_LLM_API_KEY` | empty | Environment fallback API key. Required for `api.openai.com`; optional for keyless local servers. |
| `MOORCTL_LLM_MODEL` | `gpt-4o-mini` | Environment fallback default model. |
| `MOORCTL_LLM_TIMEOUT_SECONDS` | `60` | Provider request timeout. |
| `MOORCTL_MAX_AGENT_ITERATIONS` | `6` | Reasoning/tool-call loop bound (1–20). |
| `MOORCTL_OPENROUTER_AUTH_URL` | `https://openrouter.ai/api/v1/auth/keys` | OpenRouter OAuth token-exchange endpoint (override for tests or a compatible gateway). |
| `MOORCTL_OPENROUTER_API_BASE_URL` | `https://openrouter.ai/api/v1` | Base URL saved on connections created through OpenRouter sign-in. |
| `MOORCTL_PUBLIC_API_URL` | derived from request host | Externally reachable API base (for example `https://api.example.com/api`) used to build channel webhook URLs behind a proxy or in Docker. |
| `MOORCTL_PHOTON_API_BASE_URL` | `https://api.photon.codes` | Photon outbound messaging API base used by `message.send` jobs. |

## Background worker

| Variable | Default | Description |
| --- | --- | --- |
| `MOORCTL_WORKER_ENABLED` | `true` | Run the embedded background worker (events → jobs, provider health probes) inside the API process. |
| `MOORCTL_WORKER_INTERVAL_SECONDS` | `5` | How often the worker claims due events and jobs. |
| `MOORCTL_PROVIDER_PROBE_INTERVAL_SECONDS` | `900` | How often provider connections are re-probed (on start, on change, on failed runs and on this sweep). |

## Docker Compose and console build

| Variable | Default | Description |
| --- | --- | --- |
| `MOORCTL_DB_PASSWORD` | `moorctl` | Docker Compose only: password for the internal PostgreSQL service. |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api` | Admin console build-time API base URL as seen from the browser. |
