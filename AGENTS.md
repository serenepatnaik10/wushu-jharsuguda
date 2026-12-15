# AGENTS.md

Standing rules for AI agents and contributors working on this repository. Read this file
before changing anything, and review pull requests against it. Product requirements live
in `docs/Jharsuguda-Wushu-PRD.md` (converted from `Jharsuguda-Wushu-PRD.pdf`; the
Markdown copy is complete and the root-level PDF has been removed).

## 1. Project purpose (Rule 1)

The Jharsuguda District Wushu Association (JDWA) website: a public visitor site presenting
the association, its training centres, athletes, achievements, news and community, plus a
permission-based admin panel that lets the association keep all content current without a
developer. Every heading, description, image, date, link, label and display setting in the
PRD is an editable admin/DB field. The same structure is reused for other district
associations, each with its own site and admin accounts (PRD §1–§3).

## 2. Repository structure (Rule 2)

```text
client/                  React 19 + Vite 8 + Tailwind 4 single-page app
  src/modules/public/    Visitor pages: Home, About, Dojos, Achievements, News,
                         ArticleDetail, Gallery, Contact, FAQs, Community, 404
  src/modules/admin/     Admin panel pages, layouts and cmsConfig.js field definitions
  src/services/          publicApi.js, adminApi.js — the only API entry points for pages
  src/shared/            PublicLayout, Navbar, Footer, LoadState, useAsyncData,
                         safeUrl, DemoLabel, api.js, contexts
  test/                  Vitest + Testing Library tests
server/                  Express 5 + Mongoose 9 API (ESM)
  src/config/            env.js, permissions.js (ALL_PERMISSIONS), db.js
  src/models/            Mongoose models (ContentCollections, ContentSingletons, ...)
  src/modules/auth/      Sign-in / session routes
  src/modules/admin/     CMS + media routes, cms.registry.js validation registry
  src/modules/platform/  Users, roles, settings, audit-log routes
  src/modules/public/    Public read routes and enquiry submissions
  src/routes/            health.js
  src/services/          audit.service.js, storage.service.js, email.service.js
  src/shared/            accessGuards.js, validators.js, ageCategory.js, middleware
  src/seed/              seed.js, seedData.js, createPlatformAdmin.js
  test/                  Vitest tests incl. Supertest integration tests
scripts/                 check-file-size.mjs, run via `npm run check:size`
docs/                    PRD Markdown conversion, FACTS_TO_CONFIRM.md
.github/                 pull_request_template.md, workflows/ci.yml
```

Run locally from the repository root with `npm run dev` (starts server on port 4000 and
client on port 5173 together; running the client alone produces 502 proxy errors).

## 3. Coding conventions (Rule 3)

- ES modules everywhere (`"type": "module"` in both packages). React functional
  components with hooks; server code is plain Express route handlers + services.
- File naming: components/pages `PascalCase.jsx`; services `*.service.js`; route modules
  `*.routes.js`; shared helpers camelCase (e.g. `accessGuards.js`, `useAsyncData.js`).
- Styling: Tailwind utility classes plus CSS variables for dark/light themes. Preserve
  existing colours, typography, spacing and layout unless a specific fix requires change.
- Lint with oxlint on **both** client and server (`npm run lint`); format with Prettier
  (`npm run format`, config in `.prettierrc.json`: single quotes, semicolons,
  `printWidth: 200`, trailing commas). `npm run format:check` runs in CI.
- Server validation with Zod schemas (`server/src/shared/validators.js`,
  `server/src/modules/admin/cms.registry.js`); client admin fields declared in
  `client/src/modules/admin/cmsConfig.js` and kept in sync with the server registry.
- Permissions are data: `page.action` strings from `ALL_PERMISSIONS`
  (`server/src/config/permissions.js`). New roles need no code change.
- Tests: Vitest on both sides (`npm run test:server`, `npm run test:client`).

## 4. File-size limit (Rule 4)

JavaScript and JSX files under `client/src` and `server/src` must not exceed **400 lines**
(enforced by `scripts/check-file-size.mjs`, `npm run check:size`, part of CI). Six legacy
files already exceed the limit and are recorded in that script as ceilings: they must not
grow, no new entries may be added, and entries are removed as files are split.

## 5. Multi-tenancy and permission security (Rules 5–9)

- **Rule 5:** Every database lookup, update or deletion by ID for a non-platform user
  must include `associationId: req.user.associationId`. Use the shared helpers in
  `server/src/shared/accessGuards.js` (`scopedFilter`, `loadScopedRecord`,
  `loadAssignableRole`). Cross-association records return **404**. The only exception is
  platform-scope users (`isPlatformScope`), who may access any association.
- **Rule 6:** Nobody can assign permissions they do not personally hold. Every assigned
  permission must also exist in `ALL_PERMISSIONS`
  (`assertPermissionsAssignable` in `accessGuards.js`).
- **Rule 7:** Non-platform users cannot create, edit or assign a role with
  `isPlatformScope: true`. A supplied `isPlatformScope` from a non-platform user is
  ignored and saved as `false` (`resolveRolePlatformScope`).
- **Rule 8:** Users cannot change their own `roleId`, and cannot deactivate themselves
  (`assertSelfAccountUpdateAllowed`). Only platform-scope users may edit system roles
  (`isSystem: true`, `assertRoleEditable`).
- **Rule 9:** Every permission/security rule must have a Supertest route test
  (`server/test/api.integration.test.js`, `server/test/platformSecurity.test.js`).
  Add route tests for any new permission-affecting behaviour before merging it.

## 6. Secrets and seeding (Rules 10–11)

- **Rule 10:** No hardcoded passwords, secrets or default credentials anywhere.
  Configuration comes only from server environment variables (`server/src/config/env.js`,
  documented with blank placeholders in `server/.env.example`). Create the real initial
  Platform Admin with `npm run create-admin`, which prompts at runtime.
- **Rule 11:** Demo seeds must never run in production. The seed
  (`server/src/seed/seedData.js`, `validateDemoSeedEnvironment`) refuses to run when
  `NODE_ENV=production` and requires a `SEED_DEMO_PASSWORD` of at least 12 characters
  with no default. Production also requires `SITE_URL` (server refuses to boot without it).

## 7. Demo and sample content (Rules 12–14)

- **Rule 12:** Every sample/demo record must have `isDemo: true` (field present on all
  content collections/singletons, `Association` and `User` in `server/src/models/`;
  visitor `EnquirySubmission` records are real data and excluded). The seed marks all
  seeded records with `markSeededRecordsAsDemo`.
- **Rule 13:** The top sample-content banner ("This site is showing sample content.")
  was removed at the owner's request and must not be restored (`PublicLayout.jsx`
  renders no banner; `client/test/demoContent.test.jsx` asserts its absence).
  Demo records still carry `isDemo: true` and demo cards show a small "Sample"
  label (`client/src/shared/DemoLabel.jsx`).
- **Rule 14:** Never claim anything is "Verified" or "Official" (recognition, affiliation,
  results, governing-body status, website address) without association confirmation.
  Unconfirmed items are listed in `docs/FACTS_TO_CONFIRM.md` and worded as sample/demo.

## 8. Content and data flow (Rules 15–18)

- **Rule 15:** Content lives in the database or seed/data files — never hardcoded arrays
  or copy inside route files or components (e.g. events are `FixedEvent` DB records from
  `server/src/seed/seedData.js`, not constants in `public.routes.js`).
- **Rule 16:** Avoid long fallback text with `|| '...'`. Missing CMS/DB text stays
  missing (fix the data or the seed); components must not invent substitute prose.
  Short path fallbacks for images (e.g. `safeUrl(x) || '/images/podium.svg'`) are allowed.
- **Rule 17:** Pages obtain data only through the service layer
  (`client/src/services/publicApi.js`, `adminApi.js`) and the `useAsyncData` hook
  (`client/src/shared/useAsyncData.js`). No direct `fetch`/`apiRequest` calls in pages.
- **Rule 18:** Every page must handle three states via `LoadState`
  (`client/src/shared/LoadState.jsx`): loading message, error with a working
  **Try again** retry, and loaded content. Layouts keep Navbar/Footer rendered when
  site data fails to load.

## 9. Visitor/admin separation and image performance (Rules 19–21)

- **Rule 19:** Admin pages are lazy-loaded (`React.lazy` in `client/src/App.jsx` with a
  `Suspense` fallback). `/admin` URLs and bookmarks keep working; auth stays server-side.
- **Rule 20:** The visitor website must never show admin links or admin management
  notes (no Admin Portal/Admin Panel links in Navbar, Footer, 404 page or Gallery).
- **Rule 21:** Images below the first screen must use lazy loading (`loading="lazy"`)
  and carry explicit dimensions (width/height or a fixed-aspect container) so layout
  does not shift. Every image needs alt text.

## 10. Uploads and URLs (Rules 22–23)

- **Rule 22:** Uploads accept only JPG, PNG, WebP and PDF (5 MB limit, rate-limited),
  verified by **file signature** (magic bytes) in
  `server/src/services/storage.service.js` — never by trusting the browser MIME type.
  SVG uploads are rejected. PDFs are served as attachments. Cloudinary uploads are
  signed server-side with secrets only in server env vars.
- **Rule 23:** Every URL field must pass server-side `safeUrl`/`safeInternalLink`
  validation (`server/src/shared/validators.js`: valid HTTP/HTTPS or single-slash
  internal paths only; `javascript:`, `data:`, protocol-relative and control-character
  URLs are rejected) **and** client-side `safeUrl()` (`client/src/shared/safeUrl.js`)
  at every `href`/`src` sink that renders API data.

## 11. Athlete privacy (Rule 24)

Private athlete fields — `dateOfBirth`, `medicalNotes`, `identityDocumentNote`,
`guardianContact` — must never appear in audit logs
(`server/src/services/audit.service.js` redacts them as `[REDACTED]` and records only
changed-field markers) or in any list/response for users without `athletes.view`
(achievements list strips `dateOfBirth` and returns only the computed category;
public summaries in `server/src/shared/ageCategory.js` exclude all four fields).
Publishing any athlete's photograph requires recorded `publishConsent` (enforced
in the backend public summary, which only returns `athletePhoto` when consent is
true, and in the public components, which fall back to the neutral placeholder
without it) — including guardian consent for minors (PRD §8). Seed data sets
`publishConsent: false` for every athlete.

## 12. Git and pull-request workflow (Rules 25–27)

- **Rule 25:** One branch and one pull request per task, with small, meaningful commits
  (conventional messages, e.g. `fix: scope users and roles routes to association`).
  Current review branch: `fix/repo-review-15-dec`. Never rewrite existing commit
  history: no force push, no amend/rebase of published commits.
- **Rule 26:** Run `npm run ci` from the repository root before every pull request
  (lint client+server, `format:check`, `check:size`, server tests, client tests,
  production build) and record the actual result in the PR's "How I tested" section.
  PRs into `main` must use `.github/pull_request_template.md`
  (What changed / Why / How I tested / Screenshots).
- **Rule 27:** Never push or commit directly to `main`, and never push, open a pull
  request, or merge without explicit permission from the repository owner. `main` is
  protected in GitHub Settings → Branches so changes require a pull request and,
  once a CI status check exists, passing checks (see `.github/workflows/ci.yml`).

## 13. Preservation rules

- Preserve the visitor website design, content, layout, colours, typography, headings,
  images, navigation, dark/light themes, and responsiveness unless a specific fix
  requires a change.
- Preserve existing admin functionality unless a specific security or usability fix
  requires a change.
- Do not delete existing features, redesign the UI, or replace the implementation.
- Never invent association facts, credentials, secrets, or configuration values.
- Do not expose secrets in code, commits, logs, or pull request descriptions.
- Explain which files will change and why before each major change.

## 14. Verification

- Run the relevant tests after each fix, then the full `npm run ci` from the repository root.
- Report only actual test results. Never invent or assume passing results.

## 15. Reviewing a pull request

A fresh agent session reviewing a pull request against this file must check that:

- The PR targets `main` from the task branch and contains no history rewrite.
- Commits are small and clearly messaged, one fix per commit.
- No visitor design/content or admin functionality was changed without a stated reason.
- `npm run ci` results are recorded in the PR's "How I tested" section.
- Nothing was pushed, merged, or force-pushed without the owner's explicit permission.
- Rules 5–9 (scoping, permission ownership, Supertest coverage), 12–14 (demo marking,
  Sample labelling with no restored banner, no unconfirmed claims), 22–24 (uploads,
  safe URLs, athlete privacy) hold in the diff.

## 16. Permanent rules from the December 2026 repository reviews

- Never use a real person's photograph for a different named person.
- Use neutral placeholders (`/images/placeholder-person.svg`,
  `/images/placeholder-avatar.svg`) when an authorised photograph is unavailable.
- Never set `publishConsent` to true in seed/demo data; it may only be enabled by
  an administrator after written consent (including guardian consent for minors)
  is recorded.
- Alt text must accurately describe the actual image — never invent descriptions
  or names.
- Every externally sourced photograph must be included in `docs/IMAGE_CREDITS.md`
  and on the public Photo Credits page (`/photo-credits`).
- Upcoming, ongoing and completed event statuses are calculated from dates in
  `Asia/Kolkata` (`loadFixedEvents`), never manually typed in seed data.
- When replacing a component, remove the obsolete component and migrate its tests.
- Every new feature must have its own branch and pull request.
