# VibeTube

VibeTube is a Russian-language video-sharing app built with React, TypeScript and Supabase. Creators can publish a video with a thumbnail and genres. Viewers can search by title, channel or genre, follow creators and join threaded discussions.

[Guest demo](#guest-demo) · [Local development](#local-development) · [Architecture](#architecture) · [Roadmap](ROADMAP.md) · [Security](SECURITY.md)

**Development status** — Pre-release. The guest demo works without an account. Connected features require a running Supabase instance. Hosted service availability is unverified.

## Guest demo

![Gallery of three procedurally generated clips](docs/demo.png)

With Node 24, run the following from the repository root on this branch.

```sh
npm run setup
npm run dev
```

Open [localhost:5173/demo](http://localhost:5173/demo) directly. No environment file, Supabase instance or shared credentials are needed. Search for **Орбита**, play a clip, like it, subscribe or leave a temporary comment. Reload to clear everything. The demo has its own entry point, uses bundled media and never imports the authenticated client. Uploads and moderation are only available in the connected app.

To exercise the demo with a running dev server at 127.0.0.1:5173, run `npx playwright install chromium` and `node tests/browser.mjs` inside the nested application directory. CI runs the extended test with two disposable accounts against a local Supabase stack.

![VibeTube desktop upload wizard with title, description and genre fields](docs/upload.png)

*The upload wizard running locally with a simulated session and sample genres. No production account or media was used.*

## What you can do

| Workflow | Features |
| --- | --- |
| Discover | Browse a genre, prioritize subscribed channels, search titles and authors, return to a cached feed |
| Watch | Play videos, read recommendations, like videos and reply to comments with Realtime updates |
| Publish | Choose genres, add a cover and upload a video in a three-step wizard |
| Manage a channel | Update an avatar, view watch history and liked videos, manage subscriptions |
| Moderate | Review videos, remove content and send notifications with an administrator account |
| Ask the optional assistant | Find videos with a natural-language query through a Supabase Edge Function and OpenRouter |

<table>
<tr><th>Desktop sign-in</th><th>Mobile registration</th></tr>
<tr><td width="76%"><img src="docs/login.png" alt="Desktop sign-in screen"></td><td><img src="docs/register.png" alt="Registration on a narrow screen"></td></tr>
</table>

## Local development

Use Node.js 24, npm and Git. Running Supabase locally also requires a running Docker engine with enough space for its images. The shell bootstrap works on Linux, macOS or WSL. Run commands inside the nested application directory.

```sh
git clone https://github.com/Flexer144/VibeTube.git
cd VibeTube/VibeTube
npm ci
npm run check
```

When reviewing a development branch, switch to that branch before running the install. The check runs ESLint, TypeScript, Node tests and a production build. It works without a Supabase account. Database tests run the SQL in an isolated PGlite instance with minimal stand-ins for Supabase roles and schemas.

### Start a fresh local backend

```sh
npm run db:start
cp .env.example .env.local
```

The bootstrap creates a separate ignored `.local-stack/` workspace. It copies a reconstructed [local schema](VibeTube/local/baseline.sql), applies the versioned migrations on first initialization and seeds four genres. It excludes Studio, analytics, mail delivery and the Edge runtime to reduce resource use. The [Docker integration check](https://github.com/Flexer144/VibeTube/actions/runs/53195814273) starts this stack on a clean runner and exercises Auth, profiles, publishing, genre search, view counts and deletion through the API. The API test uses a placeholder video URL. The browser test uploads a real WebM clip and cover, checks playback, subscriptions, likes and comments from a second account, then removes the video as its author. Never apply the local baseline or local grants to an existing project.

1. Copy the local API URL and **publishable** or legacy **anon** key from the CLI output into `.env.local`. Recover the values with `npx supabase status --workdir .local-stack` if needed.
2. Set `VITE_SUPABASE_URL` to the project origin, usually `http://127.0.0.1:54321`. Set `VITE_SUPABASE_ANON_KEY` to the public key. Every Vite variable is visible to the browser. Never enter a secret or service-role key.
3. Run `npm run dev` and open [localhost:5173](http://localhost:5173). Restart Vite after changing the environment.
4. Open `/register`. Use a test email, a username of 6–20 Latin letters, digits or underscores and an 8–30 character password with a Latin letter. Local email confirmation is off by default.
5. The initial feed is empty. Open `/upload`, enter a title and description, choose a genre and use a JPG or PNG cover up to 5 MB and an MP4 up to 50 MB. Use media you own. Check search, playback and comments from another local account.
6. Stop the local services with `npm run db:stop`. The CLI preserves local data by default.

If Docker cannot extract an image, check available disk space and the Docker storage driver. A blank page often means missing environment variables. A failed view query can indicate that the historical migrations were run without the initial schema.

### Existing Supabase project

Use a separate staging project first. The historical migrations assume existing tables, storage buckets and a Realtime publication. Compare the database against [the generated types](VibeTube/src/shared/types/database.ts) and review the deployed migration history before applying any pending SQL. The reconstructed local baseline is not a production dump.

The client expects public buckets named `videos`, `thumbnails` and `avatar`. Uploads use a user-ID folder. Public URLs can be accessed by anyone with a link. Restrict writes with storage policies and test ownership with two accounts.

### Optional assistant

The production function remains unchanged. The quota upgrade and matching function under `local/pending/` are staged for separate approval. The core video workflows do not require OpenRouter. The compact local stack omits this service. To enable it in an authorized staging project, apply the [quota migration](VibeTube/local/pending/20261026120000_reserve_ai_request.sql) first. Configure `OPENROUTER_API_KEY` and optionally `AI_MODEL` as function secrets in Supabase. Deploy the matching staged `vibetube-ai` from `local/pending/` with JWT verification enabled. Supabase supplies the server-side project credentials. Never put provider credentials in Vite.

Each account can reserve up to five requests per minute and 100 per rolling day. A failed upstream request still consumes a reservation. The function sends the question, up to ten prior messages and metadata for up to 100 recent accessible videos to OpenRouter. Review [security and privacy considerations](SECURITY.md) before enabling it.

```sh
cd local/pending/vibetube-ai
deno check --frozen --node-modules-dir=none index.ts
```

## Architecture

```mermaid
flowchart LR
  Browser[React SPA] --> Auth[Supabase Auth]
  Browser --> API[PostgREST and RLS]
  Browser --> Storage[Storage]
  Browser --> Realtime[Realtime comments]
  API --> DB[(PostgreSQL)]
  Browser --> Edge[Optional assistant]
  Edge --> DB
  Edge --> Provider[OpenRouter]
```

| Path under VibeTube/ | Responsibility |
| --- | --- |
| `src/app` | Route guards, session and profile state, lazy-loaded pages and layout |
| `src/pages` | Feed, search, watch, upload, profile, authentication and administration |
| `src/components`, `src/widgets` | Cards, subscriptions, navigation and assistant UI |
| `src/shared` | Database types, Supabase client, search filters, storage helpers and UI primitives |
| `supabase/` | Versioned SQL changes and the Deno Edge Function |
| `local/`, `tests/` | Development bootstrap and isolated regression tests |

## Build and deployment

Run `npm run build` then `npm run preview` to inspect the static build. For Vercel, use `VibeTube` as the project root, `npm ci` as the install command, `npm run build` and output directory `dist`. Set both public variables before building. Configure Auth redirect URLs for the intended host. The included Vercel configuration supports direct SPA links. Check login, protected redirects and a direct video URL before promoting any deployment.

## Participation and licensing

Read [CONTRIBUTING.md](CONTRIBUTING.md), [CHANGELOG.md](CHANGELOG.md) and the [release roadmap](ROADMAP.md).

## License

Copyright (c) 2026 Nikita Lopata. Original VibeTube source code owned by Nikita Lopata is available under the [MIT License](LICENSE). Third-party libraries, fonts and icons retain their own licenses. This grant excludes third-party branding and user-uploaded content. See the [asset and dependency inventory](docs/dependencies.md) and the generated `dist/THIRD_PARTY_NOTICES.txt`.
