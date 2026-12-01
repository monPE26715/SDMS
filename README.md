# Sports Day Management System

## Appwrite setup

Copy [.env.example](./.env.example) to `.env` and set `ADMIN_KEY` to an API key
from the `sdms` project at `https://sgp.cloud.appwrite.io/v1`. The server uses account and
user APIs for Google sign-in and team APIs for dashboard administration.
Maintenance scripts that use `CLEANUP_ADMIN_KEY` need a key from this project too.

Enable Google OAuth in that project, register the application's hostname as a web
platform, and configure Google's authorized redirect URI to
`https://app.mon.rip/v1/account/sessions/oauth2/callback/google/sdms`.
The application callback remains `/login/oauth/success` on the application's host.

The OAuth callback URLs below still reference `app.mon.rip`; verify the provider's
configured callback before changing those URLs.

For Google sign-in after moving instances:

1. In the new Appwrite console, open project `sdms` → Auth → Settings → Google.
   Enable the provider and enter your Google OAuth **Web application** client ID
   and client secret.
2. Copy the callback URI displayed there into the Google Cloud OAuth client's
   **Authorized redirect URIs**. For this instance it should be
   `https://app.mon.rip/v1/account/sessions/oauth2/callback/google/sdms`.
3. Add your application's hostname as a Web platform in Appwrite; add `localhost`
   too if developing locally. These are the app's hostnames, not the Appwrite hostname.
4. Set `ADMIN_KEY` to a key from the new `sdms` project with `sessions.write` for
   session creation and `users.write` for the callback's initial user setup.
5. Rebuild/restart after changing the environment, then open `/login` and use
   **Continue with Google**. The sign-in link performs a full-page request to
   `/login/oauth`, since it is a server endpoint rather than a Svelte page.

If Google reports `redirect_uri_mismatch`, compare its requested redirect URI with
the one saved in Google Cloud. If Appwrite rejects a success/failure URL, check
the Web platform hostnames. If the callback reports missing permissions, check
the new API key's scopes. Local HTTP development uses a non-secure session cookie;
HTTPS uses a secure cookie.

Runtime table access is pinned to the `unified` database. If
`PUBLIC_APPWRITE_DATABASE_ID` is set, it must be `unified`; another value fails fast.
The one-time synchronization utility still reads legacy source databases and writes
the migrated rows into `unified`. The app does not require Appwrite Storage or a
profile-picture bucket. Account details and sign-out remain available at `/profile`;
navigation uses a local account icon.

Restart or rebuild the app after changing environment variables, since SvelteKit
embeds the public Appwrite settings at build time.

## Dependencies and development

Use Node.js 22.17+ on the 22.x line, or Node.js 24+, and npm. Run `npm ci` to install
the locked dependencies, `npm run dev` to develop, and `npm run build` to build.
Use `npm run check` for Svelte/TypeScript diagnostics and `npm run lint` for code style.

See [DEPENDENCIES.md](./DEPENDENCIES.md) for the dependency usage audit, upgrade
versions, compatibility exception, and remaining upstream audit findings.

SvelteKit configuration now lives in [vite.config.ts](./vite.config.ts), with
environment declarations in [src/env.ts](./src/env.ts). App imports use the
`#lib/*` and `#cmp/*` mappings declared in [package.json](./package.json).
Maintenance scripts live in [external/](./external/); `npm run sync:unified` runs
the database synchronization script.

## Contributors:

- Kantapat Sukareelak (monPE26715)
- Seth Kanoksikarin (SethNooby1)
- Phongthikorn Thongard (T-Phongthikorn)
