---
---

# Deploying the Frontend

The g0v0 website frontend can be deployed separately from the backend. Before
deploying any frontend, make sure your g0v0 backend is already reachable from
the public internet.

## General Requirements

No matter which frontend you use, you usually need to check both the **server
configuration** and the **frontend configuration**.

### Server Configuration

Before deploying a frontend, you should at least review these settings:

- `SERVER_URL`: public backend API address
- `FRONTEND_URL`: frontend site address
- `CORS_URLS`: required if the frontend calls the API cross-origin
- `OSU_WEB_CLIENT_ID` and `OSU_WEB_CLIENT_SECRET`: web frontend login uses OAuth
  only, so these settings must stay consistent with the frontend
- `ENABLE_TURNSTILE_VERIFICATION` and `TURNSTILE_SECRET_KEY`: required if the
  frontend enables Cloudflare Turnstile

For the full description of these settings, see
[Configurations](../reference/configurations.md). If you have migrated to the v2
configuration, the corresponding entries are `FrontendUrl`, `CORSAllowUrls`,
`OsuWebClientId`, and `OsuWebClientSecret` in `general.json`, and
`EnableTurnstileVerification` / `TurnstileSecretKey` in `verification.json`; see
[v2 Configurations](../reference/v2-configurations.md).

If you use **AWS S3** or Cloudflare R2 storage and let the frontend access
avatars, covers, or other static assets directly, also allow the frontend domain
in the bucket CORS configuration.

### Frontend Configuration

A frontend deployment usually requires changes to:

- the API base URL
- hosting platform settings for the frontend domain
- verification settings such as the Turnstile Site Key
- branding information such as title, icons, and analytics scripts

If your frontend is still a single-page app hosted on a platform that does not
handle client-side routing fallback, you also need an SPA fallback rule. This is
not necessary for gusou-lazer-web (Next.js), described below.

### Frontend Attribution Requirement

If you use g0v0-server as the backend and deploy a frontend for it, keep clear
and visible attribution in the frontend itself. For example, in the footer, an
about page, or repository documentation, include at least:

```text
g0v0-team/g0v0-server - https://github.com/g0v0-team/g0v0-server
```

It is recommended to also mention the backend project and original developers in
the frontend repository README or site footer.

## [gusou-lazer-web](https://github.com/g0v0-team/gusou-lazer-web)

gusou-lazer-web is the **Next.js** web client for g0v0 server. Public pages are
server-rendered per request by the App Router, with independent indexable
language versions at `/en` and `/zh`; some complex interactive pages still use a
React Router compatibility layer. It requires a Node.js runtime and is **no
longer a Vite static site that can be dropped onto any static host**.

It works well on Vercel and similar platforms that support Node.js/Next.js. You
can also self-host it by running `pnpm start` with Node.js behind a reverse
proxy such as NGINX.

:::warning Note

When deploying gusou-lazer-web, do not change only the frontend environment
variables. If you change domains, CORS, the Web OAuth Client, or Turnstile,
update the backend configuration as well.

:::

### Change Frontend Configuration

gusou-lazer-web's web login and token refresh flows depend on OAuth. You must
change the backend `OSU_WEB_CLIENT_ID` and `OSU_WEB_CLIENT_SECRET`.

:::tip Tip

`OSU_WEB_CLIENT_ID` can stay at the default value `6`, or you can change it to
an integer below `10` to avoid conflicts with OAuth clients created by users. In
g0v0, user-created OAuth client IDs start from `10`.

:::

You can generate a new `OSU_WEB_CLIENT_SECRET` like this:

```sh
openssl rand -hex 40
```

`OSU_WEB_CLIENT_SECRET` should be replaced with the generated secret. After you
change it, keep the frontend and backend values consistent.

First, fork
[`g0v0-team/gusou-lazer-web`](https://github.com/g0v0-team/gusou-lazer-web) to
your own GitHub account, and make code and configuration changes in your own
fork.

In `.env` (or `.env.local`), you should at least confirm these values:

```dotenv
NEXT_PUBLIC_API_BASE_URL=https://lazer-api.example.com
NEXT_PUBLIC_SITE_URL=https://osu.example.com
NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_turnstile_site_key
```

- `NEXT_PUBLIC_API_BASE_URL`: backend API base URL; falls back to
  `https://lazer-api.g0v0.top` when unset.
- `NEXT_PUBLIC_SITE_URL`: public site origin used for absolute URLs in
  canonical, hreflang, Open Graph, robots, and sitemap.
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: Cloudflare Turnstile site key; when
  Turnstile is enabled it must match the backend `TURNSTILE_SECRET_KEY`.
- `BEATMAPSETS_SSR_ACCESS_TOKEN` (optional, server-only): access token used when
  the server prefetches beatmapset search results. Do **not** prefix it with
  `NEXT_PUBLIC_`, or it will end up in the browser bundle. When unset, SSR tries
  an anonymous request and falls back to an anonymous result on 401.

`NEXT_PUBLIC_` variables are embedded into the browser bundle; never put secrets
in them.

Besides environment variables, you may also need to adjust these files:

| File                      | Description                                                                                                                                                                                                          |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/utils/api/config.ts` | Contains `web_client_id` / `web_client_secret` (and `osu_client_id` / `osu_client_secret`); update the web pair if you change backend `OSU_WEB_CLIENT_*`, and the game pair if you change the launcher OAuth client. |
| `src/app/manifest.ts`     | Change the PWA name, description, theme colour, and icons.                                                                                                                                                           |
| `public/`                 | Replace logos, backgrounds, favicon, and other static assets.                                                                                                                                                        |
| `next.config.ts`          | Change Next.js settings, redirects (for example `/home/password-reset` opened by the lazer client is redirected to `/password-reset`), and image configuration.                                                      |
| `vercel.json`             | Keeps the Next.js framework configuration, CORS headers, and redirects from the old domains to the new domain; migrate these rules if your platform does not read Vercel config.                                     |

### Build and Run the Frontend Locally

If you want to verify the build locally, install dependencies in your fork and
run:

```sh
corepack enable
pnpm install
pnpm build
pnpm start
```

`pnpm build` writes the build output to `.next/`, and `pnpm start` runs the
Node.js server that serves pages and SSR. Node.js 20 or newer is required.

### Deploy to Vercel and Similar Platforms

If you are deploying to a platform with built-in Next.js support such as Vercel:

1. Import your own fork into the hosting platform.
2. Use the `main` branch from your fork.
3. Choose Next.js as the framework (Vercel detects it automatically) and Node.js
   20+ as the runtime.
4. Use `corepack enable && pnpm install --frozen-lockfile` as the install
   command.
5. Use `pnpm build` as the build command.
6. Vercel uses `.next` as the output directory and handles SSR automatically.
7. Add `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_SITE_URL`,
   `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, and optionally
   `BEATMAPSETS_SSR_ACCESS_TOKEN` as environment variables.

If you use Vercel, the repository `vercel.json` can be used as the default
reference; it also redirects the old domains `lazer.g0v0.top` and `www.g0v0.top`
to `https://osu.g0v0.top`.

For self-hosting (for example a VPS with NGINX), run `pnpm start` after building
and reverse proxy your domain to the Node.js port; do not expose `.next/` as a
plain static directory.

gusou-lazer-web handles routing with the Next.js App Router together with its
built-in React Router compatibility layer, so it does not need the `index.html`
SPA fallback rewrite used by traditional SPAs.

The recommended setup is to set `NEXT_PUBLIC_API_BASE_URL` to the public backend
API URL (for example `https://lazer-api.example.com`) and allow the frontend
domain in the backend `CORS_URLS` (v2: `CORSAllowUrls`); also set `FRONTEND_URL`
(v2: `FrontendUrl`) to the frontend site URL.

### Test Login

After deployment, open the language-prefixed login page:

```text
https://your-frontend-domain.com/en/login
```

If the page opens correctly and login works, the frontend address, backend API
address, and OAuth configuration are basically correct.

Then follow
[Connect to the Server from the lazer Client](../../g0v0/login-from-client.md):

- set `Website Url` to the frontend address
- set `API Url` to the backend API address
