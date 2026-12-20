<div align="center">

<img src="./docs/images/mark.png" width="88" alt="The API Router mark: a rounded ink tile with a stencilled A and a violet crossbar">

# API Router

**An AI gateway for models, applications and agents — routed through one endpoint.**

One endpoint for OpenAI, Anthropic, Google Gemini and every model behind them: routing, quotas, billing and audit in a single self-hosted binary.

</div>

---

## What this repository is

API Router is a self-hosted AI gateway. It speaks the four major text protocols
(OpenAI Chat Completions, OpenAI Responses, Anthropic Messages, Gemini), routes
requests across upstream channels with weights and failover, and accounts for
every token in a currency you choose.

It is built on the [New API](https://github.com/QuantumNous/new-api) /
[One API](https://github.com/songquanpeng/one-api) lineage — the Go service,
relay layer and operator features are theirs. The interface in `web/` is
organised by a design system documented in [DESIGN.md](./DESIGN.md): warm paper,
ink type, hairline rules, one accent stamp and two typefaces.

## Screenshots

The marketing sheet and the operator console share one language: warm paper,
ink type, hairline rules, one violet accent stamp and two typefaces. Screens
below are from this tree; API keys are redacted.

| | |
| --- | --- |
| ![Landing page](./docs/images/landing.png) | ![API keys](./docs/images/console-keys.png) |
| **Landing** — paper stock, one accent, the rules carry the structure | **API keys** — a ruled table: 2px header rule, hairline rows, tabular numerals, redacted keys |

| |
| --- |
| ![Console dashboard](./docs/images/console-dashboard.png) |
| **Dashboard** — quota, spend and request volume as flat plates; the charts are the one place the six-swatch palette is allowed |

Dark mode is not a tinted grey — it is the inverted stock: the same sheet
printed in reverse, where paper becomes the type and the accent lifts so it
still reads.

| | |
| --- | --- |
| ![Landing, dark](./docs/images/landing-dark.png) | ![API keys, dark](./docs/images/console-keys-dark.png) |
| **Landing, ink stock** | **Console, ink stock** |

| |
| --- |
| ![Console dashboard, ink stock](./docs/images/console-dashboard-dark.png) |
| **Dashboard, ink stock** — the same grid, printed in reverse |

<table>
<tr><td width="50%">

**Paper, not a colour wash.**
The page is warm paper, panels are brighter paper, type and rules are ink. A
saturated ground photographs well and fails the moment it has to hold a table
of log rows, so colour is a stamp, not a surface.

</td><td width="50%">

**Rules instead of shadows.**
There is no elevation anywhere in the product. A 1px hairline separates rows,
inputs and panel edges; a 2px ink rule frames a table head or a section break.
If a thing looks detached, it is the wrong design.

</td></tr>
<tr><td>

**One radius, everywhere.**
A single `--radius` drives the whole scale, so cards, inputs, popovers and
buttons share one corner and no component can drift.

</td><td>

**Two faces, no exceptions.**
Public Sans for structure, JetBrains Mono for every numeral. All figures are
tabular, so columns of quotas line up like a specimen sheet.

</td></tr>
</table>

### The mark

<p align="center"><img src="./docs/images/mark.png" width="56" alt="The API Router mark"></p>

The logo is a rounded ink tile with an **A** stencilled out of it and a violet
crossbar that keeps the counter open even at 16px in a browser tab.

- **Cut, not drawn.** The letter is negative space inside the tile, so it never
  needs a stroke weight that only works at one size — it is legible from a 16px
  favicon up to the sign-in screen.
- **Self-inverting.** The tile is `currentColor` and the letter is the surface
  colour, so on an ink footer or in dark mode the same mark reprints itself
  without a second asset.
- **One accent.** The crossbar is the only place in the product where the brand
  colour is used structurally; every accent preset reprints the mark in its own
  hue.

It ships as one source of truth, `web/public/brand/api-router-icon.svg`, with
rasterised `logo.png`, `favicon.ico` and `apple-touch-icon.png` beside it, and as
the `<ApiRouterMark>` React component for in-app use.

## Capabilities

| Area | What you can do |
| --- | --- |
| Model access | Use OpenAI Chat Completions, Responses, Anthropic Messages and Gemini APIs; stream responses and use tools, reasoning and multimodal inputs where the upstream supports them |
| Routing | Configure model mappings, channel priorities and weights, retries, channel affinity and multiple upstream keys |
| Usage and costs | Manage quotas, subscriptions, usage logs, cache accounting, expression-based pricing for different usage tiers, and wallet top-ups (Stripe, Epay, Creem, Waffo / Waffo Pancake, and NOWPayments hosted crypto invoices) with atomic idempotent settlement and callback amount verification |
| Access control | Manage users, groups, fine-grained permissions and key restrictions; OAuth/OIDC, passkeys, two-factor authentication, session management and rate-limited initial setup |
| Asynchronous tasks | Extend image, video, audio and hybrid provider APIs with JavaScript plugins (including built-in Kling, Sora, Vidu, Doubao, Alibaba, Hailuo, Jimeng, Suno, Google, Vertex AI, xAI and Kie AI), with task status polling, billing-multiplier bounds and output retrieval |
| Web console & desktop | Configure channels and models, inspect usage and audit logs, and try models in the playground — WCAG AA paper/ink contrast, keyboard-accessible navigation, 9 languages (English, Simplified Chinese, Traditional Chinese, Japanese, Korean, Spanish, French, Russian and Vietnamese), plus an optional Electron desktop wrapper |

### Protocols and endpoints

| Interface | Common endpoints |
| --- | --- |
| OpenAI Chat / Responses | `POST /v1/chat/completions`, `POST /v1/responses` |
| Anthropic Messages | `POST /v1/messages` |
| Gemini | `POST /v1beta/models/{model}:generateContent`, `POST /v1beta/models/{model}:streamGenerateContent` |
| Realtime / Responses WebSocket | `GET /v1/realtime`, `GET /v1/responses` (WebSocket upgrade) |
| Images / audio | `/v1/images/generations`, `/v1/images/edits`, `/v1/audio/speech`, `/v1/audio/transcriptions`, `/v1/audio/translations` |
| Embeddings / rerank | `POST /v1/embeddings`, `POST /v1/rerank` |
| Task plugins | `POST /v1/tasks/{pluginKey}`, `GET /v1/tasks/{taskId}`, plus routes declared by each plugin |

[RelayKit](./relaykit/README.md) performs request, response and streaming
conversion between the four text protocols. Available features depend on the
channel, the upstream model and the conversion path; protocol-specific tools and
fields may not map exactly. WebSocket support also requires a compatible
upstream and channel configuration.

This README describes the current source tree. Check the release notes for the
version you deploy.

## Quick start

### Try locally with Docker

Build the image from this repository (compiles the `web/` console and Go binary) and start a single instance with SQLite bound to localhost:

```bash
docker build -t api-router:local .

mkdir -p data
docker run --name api-router -d --restart unless-stopped \
  -p 127.0.0.1:3000:3000 \
  -e TZ=Asia/Shanghai \
  -v "$(pwd)/data:/data" \
  api-router:local
```

Open [http://localhost:3000](http://localhost:3000) and complete the setup
wizard to create the administrator account. The `data` directory persists the
SQLite database across container replacements.

### Run from source

Requires Go 1.26+ (see `go.mod`) and [Bun](https://bun.sh) 1.1+.

```bash
# 1. Backend — SQLite by default, listens on :3000
PORT=3000 SQLITE_PATH=./data/api-router.db go run main.go

# 2. Frontend dev server — proxies /api, /v1, /mj and /pg to :3000
cd web
bun install
bun run dev
```

Open the URL printed by `rsbuild` (usually `http://localhost:3001`). Use
`bun run build` to produce the static bundle the Go binary serves. For the
desktop wrapper, see [electron/README.md](./electron/README.md).

### Make your first request

1. Add a channel with your upstream API key, available models and group
   assignment; run a channel test.
2. Configure model pricing and make sure the user has quota or a valid
   subscription.
3. Create an API key in the console with access to the same group and models.
4. Point your client's base URL at `http://localhost:3000/v1` for
   OpenAI-compatible clients, using the **API Router-issued key**.

```bash
# List the models this key can reach
export API_ROUTER_KEY="sk-..."
curl --fail-with-body http://localhost:3000/v1/models \
  -H "Authorization: Bearer ${API_ROUTER_KEY}"

# Then call Responses with an enabled model
curl --fail-with-body http://localhost:3000/v1/responses \
  -H "Authorization: Bearer ${API_ROUTER_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"model":"your-enabled-model","input":"Hello!"}'
```

## Repository layout

| Path | Responsibility |
| --- | --- |
| `router/`, `controller/`, `service/`, `model/`, `relay/` | Go gateway, upstream relay, payment settlement, auth and billing |
| `relaykit/` | Standalone Go module for protocol DTOs and cross-protocol conversion |
| `tokenkit/` | Standalone Go module for text and image token counting and estimation |
| `plugins/tasks/` | Built-in JavaScript task plugins (Kling, Sora, Vidu, Doubao, Alibaba, Hailuo, Jimeng, Suno, Google, Vertex AI, xAI, Kie AI) |
| `web/` | React 19 operator console and public site (Rsbuild, Tailwind CSS v4, Base UI) |
| `electron/` | Native desktop wrapper with system tray and theme-matched launch background |

## Frontend

The console is a React 19 application: TanStack Router + Query + Table, Tailwind
CSS v4, Base UI primitives, built with Rsbuild.

```bash
cd web
bun install
bun run dev          # dev server with API proxy
bun run build        # production bundle
bun x tsc -b --noEmit # TypeScript type check
bun run lint         # oxlint
bun run lint:plugins # oxlint on plugins/
bun run test -- --run # vitest
```

### Where the design lives

| File | Responsibility |
| --- | --- |
| `web/src/styles/theme.css` | Primitives (paper, ink, the accent stamp, the six data swatches), the semantic token layer for light *and* dark, the type scale, and the shared radius scale |
| `web/src/styles/index.css` | The component vocabulary: surfaces, rules, `.t-*` type classes, `.poster-grid`, `.status-square`, `.poster-wipe`, `.poster-table`, `.poster-plate` |
| `web/src/styles/theme-presets.css` | The preset axis — each preset is one accent stamp on the same paper, nothing else |
| `web/src/components/ui/*` | Primitives rewritten to the language: square buttons with a stepped wipe, ruled cards, stamp badges, print tables, segmented tabs |

**Surfaces are stock changes.** Add `data-surface="paper" | "ink" | "stamp"` to
any element and it remaps the semantic tokens for its whole subtree — colours,
borders, rules, `--stamp-foreground`, muted text — so a component dropped onto
ink needs no local overrides and stays WCAG AA legible under every accent
preset. `stamp` is the accent plate: the one surface that is a colour.

**Motion is stepped.** Transitions use `steps()`, never eased curves, so motion
reads as print registration. Everything is suppressed under
`prefers-reduced-motion`.

**The entry bundle carries one language.** Only the English catalogue is
imported eagerly; every other locale is a chunk fetched the first time that
language is used, then registered with `addResourceBundle`. The language is
resolved before the first paint (`initI18n()` is awaited in `main.tsx`), so a
non-English visitor never sees raw keys. This took the main chunk from 5.4 MB to
1.6 MB, and the user's language choice is now preserved across cache-version
sweeps.

Read [DESIGN.md](./DESIGN.md) before changing anything visual.

## Deployment

### Docker Compose

```bash
docker compose up -d
```

`docker-compose.yml` ships a PostgreSQL and a Redis service alongside the app (with a commented-out MySQL option). See
[`.env.example`](./.env.example) for every knob; the ones that matter first:

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port (default `3000`) |
| `SQL_DSN` | MySQL/PostgreSQL DSN; omit to use SQLite |
| `SQLITE_PATH` | SQLite file location when `SQL_DSN` is unset |
| `REDIS_CONN_STRING` | Enables shared cache and rate limits across instances |
| `SESSION_SECRET` | Signs session cookies — set this on every multi-node deployment |
| `TZ` | Container timezone, used for billing windows |

### Storage and configuration

SQLite is the default and is fine for a single node. For more than one instance
you need `SQL_DSN` (MySQL or PostgreSQL) and `REDIS_CONN_STRING`; without shared
Redis, rate limits and caches are per-process. Mount the data directory (or the
database volume) so state survives redeployment.

## Documentation and community

- [Repository](https://github.com/pepedesigner/api-router) — source code, issues and releases
- [DESIGN.md](./DESIGN.md) — the design system
- [Task Plugin API v1](./docs/plugin-api/v1.md) — authoring and billing conventions for JavaScript task plugins
- [RelayKit](./relaykit/README.md) — standalone protocol conversion module
- [Electron desktop wrapper](./electron/README.md) — building and running the desktop app
- [`AGENTS.md`](./AGENTS.md), [`web/AGENTS.md`](./web/AGENTS.md) — repository conventions for contributors and coding agents
- Upstream docs: [New API docs](https://docs.newapi.pro)

## Credits and license

API Router stands on the work of the [New API](https://github.com/QuantumNous/new-api)
and [One API](https://github.com/songquanpeng/one-api) projects: the Go relay,
channel abstraction, billing engine and operator tooling originate there. The
interface layer, the `web/` console and its design system are the work of
this repository.

Licensed under the **GNU Affero General Public License v3.0** — see
[LICENSE](./LICENSE). Third-party notices are in
[THIRD-PARTY-LICENSES.md](./THIRD-PARTY-LICENSES.md).

README translations inherited from upstream (`README.zh_CN.md`, `README.zh_TW.md`,
`README.fr.md`, `README.ja.md`, `README.en.md`) describe the upstream project and
may lag this tree; this file is the reference.
