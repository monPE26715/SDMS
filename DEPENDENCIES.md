# Dependency audit and upgrade

Checked on 2026-11-17 against npm latest tags and the official SheetJS distribution.

The project retains 10 runtime dependencies and 23 development dependencies. No tsparticles references were found in source, configuration, or maintenance scripts, so it was removed. Leaflet and Node type declarations are now explicit dependencies.

## Runtime and maintenance

| Package       | Previous declaration | Updated declaration       | Usage                                                                   |
| ------------- | -------------------- | ------------------------- | ----------------------------------------------------------------------- |
| appwrite      | ^21.3.0              | ^29.3.0                   | Browser accounts, teams, and TablesDB.                                  |
| dayjs         | ^1.11.19             | ^1.11.23                  | Date calculations in the admin calendar.                                |
| dotenv        | ^17.4.2              | ^18.0.10                  | Environment loading in external maintenance scripts.                    |
| exceljs       | ^3.4.0               | ^4.4.0                    | Formatted roster and schedule spreadsheet exports.                      |
| file-saver    | ^2.0.5               | ^2.0.5                    | Browser downloads of generated spreadsheets.                            |
| leaflet       | Not declared         | ^1.9.4                    | Direct import in the retained Map component; added explicitly.          |
| node-appwrite | ^20.2.1              | ^31.3.0                   | Server authentication, administration, and maintenance scripts.         |
| sveaflet      | ^0.1.4               | ^0.1.5                    | Retained Map component wrapper; no active route imports this component. |
| swiper        | ^12.0.3              | ^14.4.0                   | Member carousel imported by the admin team page.                        |
| xlsx          | ^0.18.5              | 0.20.3 (official tarball) | Student-import spreadsheet readers in maintenance scripts.              |

## Development and build

| Package                      | Previous declaration | Updated declaration | Usage                                                       |
| ---------------------------- | -------------------- | ------------------- | ----------------------------------------------------------- |
| @eslint/compat               | ^1.4.1               | ^2.1.1              | includeIgnoreFile in the ESLint configuration.              |
| @eslint/js                   | ^9.39.0              | ^10.0.1             | Recommended JavaScript lint rules.                          |
| @sveltejs/adapter-node       | ^0.0.18              | ^6.0.2              | Production Node server output.                              |
| @sveltejs/kit                | ^3.2.0               | ^3.2.0              | Routing, SSR, server handlers, build integration.           |
| @sveltejs/vite-plugin-svelte | ^6.2.1               | ^7.3.1              | vitePreprocess and SvelteKit peer requirement.              |
| @tailwindcss/vite            | ^4.1.16              | ^4.3.5              | Tailwind Vite build plugin.                                 |
| @types/file-saver            | ^2.0.7               | ^2.0.7              | Spreadsheet download type declarations.                     |
| @types/leaflet               | ^1.9.21              | ^1.9.22             | Map component type declarations.                            |
| @types/node                  | Not declared         | ^26.6.6             | Node configuration and maintenance types; added explicitly. |
| daisyui                      | ^5.4.2               | ^5.8.1              | CSS component plugin and application classes.               |
| eslint                       | ^9.39.0              | ^10.15.0            | Lint command and configuration.                             |
| eslint-config-prettier       | ^10.1.8              | ^10.1.8             | Avoids lint/formatter rule conflicts.                       |
| eslint-plugin-svelte         | ^3.13.0              | ^3.24.1             | Svelte lint rules.                                          |
| globals                      | ^16.5.0              | ^17.14.0            | Browser and Node globals for linting.                       |
| prettier                     | ^3.6.2               | ^3.10.1             | Formatting and format checks.                               |
| prettier-plugin-svelte       | ^3.4.0               | ^4.1.1              | Svelte formatting.                                          |
| prettier-plugin-tailwindcss  | ^0.7.1               | ^0.8.1              | Tailwind class sorting.                                     |
| svelte                       | ^5.43.2              | ^5.57.3             | Component compiler and runtime.                             |
| svelte-check                 | ^4.3.3               | ^4.7.8              | Svelte/TypeScript diagnostics.                              |
| tailwindcss                  | ^4.1.16              | ^4.3.5              | CSS utility classes.                                        |
| typescript                   | ^5.9.3               | ^6.0.3              | Compiler API for Svelte checking and TypeScript ESLint.     |
| typescript-eslint            | ^8.46.2              | ^8.73.0             | TypeScript parser and lint rules.                           |
| vite                         | ^7.1.12              | ^8.3.8              | Development server and production bundler.                  |

## Usage evidence

- Appwrite: [browser client](./src/lib/appwrite.ts), [server clients](./src/lib/server/appwrite.ts), [queries](./src/lib/utils.ts).
- Date handling: [calendar](./src/components/calendar.svelte), imported by the admin schedule page.
- Spreadsheet exports and downloads: [download.ts](./src/routes/dashboard/admin/download/download.ts).
- Spreadsheet imports and environment loading: [maintenance scripts](./external/) and [student preference updater](./update-student-prefs-teams.ts).
- Maps and carousel: [Map.svelte](./src/components/Map.svelte) and [member.svelte](./src/components/member.svelte). The map is retained source, currently unreferenced by active routes.
- Build, CSS, lint, and format tooling: [Vite configuration](./vite.config.ts), [app.css](./src/app.css), [ESLint configuration](./eslint.config.js), [.prettierrc](./.prettierrc), and [package scripts](./package.json).

## Compatibility and migration

All retained dependencies use the latest stable release checked, except TypeScript. TypeScript latest is 7.0.2, but SvelteKit requires ^6.0.0 and TypeScript ESLint requires <6.1.0. The project uses the latest compatible TypeScript 6.0.3 without bypassing peer checks.

SheetJS current releases are distributed outside npm. The project uses the official 0.20.3 tarball from the [SheetJS installation documentation](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/). npm 12 requires allow-remote=root in [.npmrc](./.npmrc) for this declared URL.

The [SvelteKit 3 migration](https://svelte.dev/docs/kit/migrating-to-sveltekit-3) moved configuration into [vite.config.ts](./vite.config.ts), replaced aliases with native subpath imports, updated tsconfig and page-state imports, added [environment declarations](./src/env.ts), changed request locals mutation, and enabled the external OAuth redirect explicitly. Appwrite code now consistently uses PUBLIC_APPWRITE_PROJECT_ID, matching the current environment.

Node.js 22.17+ on the 22.x line or Node.js 24+ is required. npm and [package-lock.json](./package-lock.json) define the tested installation.

## Verification

- Production build passed.
- Focused ESLint checks passed for the build/lint configuration, environment declarations, and request hook.
- ExcelJS export / SheetJS import round trip passed for student IDs, Thai text, numeric shirt numbers, and merged cells.
- Both Appwrite SDKs initialize and expose TablesDB APIs; live server compatibility was not tested.
- Svelte checking reports 29 existing errors and 204 warnings. Comparing against the earlier diagnostic baseline found no new error messages.

## Remaining upstream audit findings

npm audit reports six findings: four low and two moderate, including dependent-package summaries. The underlying advisories concern [deepmerge prototype poisoning](https://github.com/advisories/GHSA-gcqx-w48m-w2h4) in the Svelte plugin tree and [uuid buffer bounds checking](https://github.com/advisories/GHSA-w5hq-g745-h8pq) in ExcelJS. The latest direct releases still include these dependencies. npm suggests downgrading SvelteKit/adapter or ExcelJS; those downgrades were not applied.
