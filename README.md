# Jharsuguda District Wushu Association (JDWA) Website

Public website + admin panel for the Jharsuguda District Wushu Association, built to the
Product Requirements Document (PRD v1.0, 12 December 2026, Bootcamp 2026; Markdown:
`docs/Jharsuguda-Wushu-PRD.md`). The association
can update all website text, photos, dates and settings from the admin panel — no developer
needed for routine changes.

The site was originally a browser-only demo. It is now a real two-part app:

- **Website (client)** — React single-page site: Home, About, Dojos, Achievements, News,
  Gallery, FAQs, Community (Wushu quiz) and Contact, in both dark and light themes.
- **Server** — Node/Express + MongoDB. All content, enquiries and uploads are saved on the
  server. Admin sign-in uses real accounts; every action is checked on the server by a
  permission such as `news.create`.

## Run it on your computer

You need Node.js 20+ (CI uses Node 22) and MongoDB (local install or a free MongoDB Atlas cluster).

```bash
npm install                 # installs root tools
npm --prefix client install
npm --prefix server install

cp server/.env.example server/.env   # then fill in MONGODB_URI and SEED_DEMO_PASSWORD (demo only, minimum 12 characters)
# Windows PowerShell instead of cp: Copy-Item server/.env.example server/.env
npm run seed                # creates the association, demo content and demo accounts

npm run dev                 # starts BOTH together: server on http://localhost:4000, website on http://localhost:5173
```

- Website: http://localhost:5173
- Admin panel: http://localhost:5173/admin
- Health check: http://localhost:4000/api/health

## Secure first-time setup

- **Demo data (local only):** `npm run seed` requires `SEED_DEMO_PASSWORD` in
  `server/.env` with at least 12 characters. There is no default password. The seed
  refuses to run when `NODE_ENV=production`, and stops without creating any account
  if the variable is missing or too short.
- **Real initial Platform Admin:** run `npm run create-admin`. It asks for the
  administrator's email and password at runtime (password input is hidden, asked
  twice) and creates the Platform Admin account directly.
  The password is never written to source code, `.env` files, or logs. If the email
  is already registered, the script refuses to overwrite that account.
- **Password length:** one general minimum of **10 characters** applies everywhere a
  password is set or checked — sign-in (`loginSchema`), account creation and password
  updates in the admin panel (`createUserSchema` / `updateUserSchema`), changing your
  own password (`changePasswordSchema`), and the `create-admin` script above. All of
  them use the shared `MIN_PASSWORD_LENGTH` constant in
  `server/src/shared/validators/authSchemas.js` (the admin forms mirror it with
  `minLength={10}`). This 10-character general policy is separate from the stricter
  **12-character** minimum that applies only to the demo seed password
  (`SEED_DEMO_PASSWORD`, enforced by `MIN_DEMO_SEED_PASSWORD_LENGTH` in
  `server/src/seed/seedData.js`).
- **Old demo password warning:** versions before this fix shipped with a hardcoded
  demo password that is visible in the old source code and Git history. If any
  database was seeded with an older version and is shared with other people, treat
  all five demo accounts as compromised: **rotate every demo account password**
  (have each user sign in and change it, or reset them from the admin panel), or
  delete the demo users and reseed with a strong `SEED_DEMO_PASSWORD`. Note that
  reseeding alone does not reset passwords of accounts that already exist, so
  rotation or deletion is required. Confirm no account still uses the old password
  before launch.

Demo accounts created by the seed (password = the `SEED_DEMO_PASSWORD` you set):

| Email                         | Role                                                     |
| ----------------------------- | -------------------------------------------------------- |
| platform@jharsugudawushu.org  | Platform Admin — everything, all associations            |
| secretary@jharsugudawushu.org | Association Admin (Secretary)                            |
| coach@jharsugudawushu.org     | Coach — centres/sessions, no deletes of centres          |
| media@jharsugudawushu.org     | Media Volunteer — photos/videos only, no athlete records |
| helper@jharsugudawushu.org    | Office Helper                                            |

## Commands

| Command                             | What it does                                                                                                                                                                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                      | Checks client and server code style (oxlint on both)                                                                                                                                                                         |
| `npm run format` / `format:check`   | Formats the code with Prettier / checks formatting without writing (CI runs the check)                                                                                                                                       |
| `npm run check:size`                | Fails if any JS/JSX file under `client/src` or `server/src` exceeds 400 lines                                                                                                                                                |
| `npm run test:server`               | Server tests: permissions & validators, platform security, audit privacy, safe URLs, upload security, seed guards, CMS content, and Supertest integration tests against an in-memory MongoDB (never the configured database) |
| `npm run test:client`               | Client tests: every public page's loading/error(retry with **Try again**)/loaded states, CMS config consistency, CMS-managed content, image lazy-loading/dimensions, modal accessibility, SEO tags, 404 page                 |
| `npm run build`                     | Builds the website for release                                                                                                                                                                                               |
| `npm run ci`                        | Lint, format check, file-size check, server tests, client tests and production build, in order                                                                                                                               |
| `npm run seed`                      | (Re)creates demo data in the database (local/demo only; needs a 12+ character `SEED_DEMO_PASSWORD`)                                                                                                                          |
| `npm run create-admin`              | Securely creates the real initial Platform Admin (prompts for email/password, minimum 10 characters)                                                                                                                         |
| `npm run dev`                       | Starts server + website together (use this one; works from root or client folder)                                                                                                                                            |
| `npm run dev:client` / `dev:server` | Starts only one side — the website alone shows a 502 error because its API calls need the server                                                                                                                             |

Tests need no running server or real database: the Supertest integration suite
(`server/test/api.integration.test.js`) boots the Express app against
`mongodb-memory-server` (in-memory MongoDB), and the client tests mock the API
service layer. Run `npm run ci` from the repository root before every pull request.

## Git workflow (branches and protecting `main`)

- One branch and one pull request per task (for example `fix/repo-review-15-dec`);
  never commit directly to `main`. Work is merged only by pull request, with
  `npm run ci` passing and its result recorded in the PR's "How I tested" section.
- To protect `main` on GitHub (repository owner action — Settings → Branches →
  Add classic branch protection rule, or Settings → Rules → Rulesets), apply a rule
  for the `main` branch with: **Require a pull request before merging**, **Require
  status checks to pass before merging** (select the CI check from
  `.github/workflows/ci.yml` once it has run), and **Do not allow bypassing the
  above settings**. Optionally also enable **Require branches to be up to date
  before merging**. After this is set, direct pushes to `main` are rejected and
  changes can only land through an approved pull request with green checks.

## Putting it online (deploy)

1. Build the website: `npm run build` — output is in `client/dist`.
2. Serve `client/dist` with a static host or your web server. The Express server does
   **not** serve the built website — it serves only the API (`/api`), uploads
   (`/uploads`) and the dynamic `/sitemap.xml`. Every unknown path on the static host
   must fall back to `index.html` so addresses like `/dojos` work when refreshed.
3. Run the server (`npm --prefix server start`) with a real `.env` (see
   `server/.env.example`): `MONGODB_URI`, `CLIENT_URL` (your website address), and
   `SITE_URL` (the confirmed public website address, used in the sitemap — the server
   refuses to boot in production without it), plus storage settings
   (`STORAGE_PROVIDER=local` or Cloudinary with the server-only
   `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET`). Create the initial Platform Admin
   with `npm run create-admin` — never put a real admin password in `.env` or source
   code, and never run the demo seed in production (`NODE_ENV=production` makes the
   seed refuse to run).
4. Send `/api` and `/uploads` requests to the server. In development the website already
   forwards them automatically; in production set up the same forwarding in your web
   server (for example Nginx `proxy_pass`), and forward `/sitemap.xml` to the server
   too — it generates an up-to-date sitemap with every published news article. There
   is intentionally no static `sitemap.xml` in `client/public`; the server-generated
   one is the only sitemap.

## Requirements checklist (PRD)

**Pages (PRD Section 4)** — Home, About (members, coaches, athletes), Dojos (centres,
sessions, training hub), Achievements (profiles, championships, awards, certificates,
affiliations, sports bodies, partners/sponsors), News (list + article pages), Gallery
(photos, videos, albums), Contact (details, map, enquiry form, saved enquiries), FAQs,
Community (quiz). All built.

**Editable fields (PRD Section 6)** — Every heading, description, image, date, link, label
and display setting in the PRD tables is an admin field backed by a database field and a
server validation rule — including the items earlier marked missing (†): hero photo
title/description/alt text and strip photographs, button labels, member/coach display
fields, dojo map/email/overview/facilities/status, achievement awards/photos/certificate/
link, news publication date/author/status/photos, photo alt text and order, video URL,
office hours, map and enquiry-form settings. Medal totals and athlete age categories are
calculated by the server, never typed by hand. Ticker items can have start/end dates and
priority. The admin fields staying in sync with the server schemas is verified by named
tests: `client/test/cmsConfig.test.js` ("CMS config consistency (client menu vs schemas)")
checks that every admin menu entry, singleton and collection has matching schema and
group definitions, and `server/test/validators.test.js` ("every CMS section has a schema
(no missing registry entries)") checks that every CMS section has a server validation
schema in `cmsSchemas`.

**Permissions (PRD Section 7)** — Every feature is a `page.action` permission stored as
data. "One" sections get view+edit, "Many" get all five actions, visitor messages get
view+delete. Five roles are seeded (above) matching the PRD examples: only the Secretary
deletes dojos, the Media Volunteer has no athlete access, and the Platform Admin alone
manages users, roles, settings and audit logs. New roles can be added in the panel without
code changes.

**Safety and readable design (PRD Section 8)**

- Athlete dates of birth, medical notes and guardian contacts never appear on the public
  site; they are visible in the admin panel only to roles with `athletes.view`. A minor's
  photo is hidden publicly until publish consent is recorded.
- Admin sign-in uses named accounts with server-side sessions; no shared passcodes.
  Non-platform accounts are scoped to their own association: every database lookup by ID
  includes their `associationId`, and another association's records return 404 (enforced
  by the helpers in `server/src/shared/accessGuards.js` and covered by
  `server/test/platformSecurity.test.js` and `server/test/api.integration.test.js`).
  Platform-scope accounts are the exception: they may access any association.
- Enquiries are saved on the server and follow the admin-configured form (fields can be
  switched on/off in the panel; the server enforces the same rules).
- Body text is 15px, labels at least 12px, every image has alt text, pop-ups trap keyboard
  focus and close with Escape, and both themes meet WCAG AA contrast.
- Search engines: page titles/descriptions, social-sharing tags, a sitemap (static pages
  plus published articles), and a friendly 404 page.

## Things to replace before launch

- **Logo and photos** — the current logo and pictures are placeholders. The association
  must supply the approved logo and real, consented photographs (PRD Section 9, item 8).
- **Demo facts** — phone numbers, certificates, affiliations, results, sports-body
  listings, people, centres and events currently shown are sample content: seeded
  records carry `isDemo: true` and cards show a "Sample" label. (The former top
  banner "This site is showing sample content." has been removed at the owner's
  request and is not displayed.) Verify or
  replace every record and web link before publishing — see
  `docs/FACTS_TO_CONFIRM.md` (Section 9, item 4).
- **Age bands** — categories use Sub-Junior 6–11, Junior 12–17, Senior 18–40+ as of
  1 January. These are not yet confirmed by the association (Section 9, item 5).

## Decisions still open (PRD Section 9)

1. There is no separate calendar permission. Whether the public events calendar is shown
   is the platform setting `showEventsCalendarPublic`, changed only by roles with
   `settings.edit` (the PRD's "?" on this row is resolved that way).
2. Navbar, footer and theme stay fixed (platform-side only), as the PRD proposes.
3. Head coach names are shown on dojo cards — the Balangir spec excluded them; team to confirm.
4. Photo albums have no cover images/dates yet — add later if wanted.

## Assumptions made

- Official website address is **not yet confirmed** — no domain is assumed anywhere.
  Set `SITE_URL` to the confirmed address (required in production; the server
  refuses to start without it). See `docs/FACTS_TO_CONFIRM.md`.
- The hero "Register" button links to the Contact enquiry form (online registration is
  out of scope in this version), and its label is editable.
- Home previews (latest news, first FAQs, award summary) follow the Home Preview Rules;
  featured-record pinning field exists in the panel.
