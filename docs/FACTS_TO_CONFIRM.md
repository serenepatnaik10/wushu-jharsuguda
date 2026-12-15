# Facts to Confirm Before Publication

Everything currently shown on the website is **sample content** unless the
association has confirmed it separately. Seeded records are marked
`isDemo: true` and public cards show a "Sample" label. (A top banner —
"This site is showing sample content." — was previously displayed, but it has
been removed at the owner's request and must not be restored; the "Sample"
labels remain.)

This document lists what the association must confirm (and, where it differs,
replace in the Admin Panel) before launch. No real association information has
been invented for this list: current values in the database are the seeded
placeholders from `server/src/seed/seedData.js`, not confirmed facts.

## 1. Association officials

- Confirm each office bearer's **name, designation, biography, photo (with
  consent), and contact details**.
- Admin location: About page → Association Members.

## 2. Coaches

- Confirm each coach's **name, designation, experience, assigned training centre,
  biography, photo (with consent), and certification details**.
- Admin location: About page → Coaches.

## 3. Training centres (dojos)

- Confirm each centre's **name, address, contact phone/email, training hours,
  head coach, facilities, disciplines offered, photos, and map location**.
- Admin location: Dojos → Training Centres (and Training Hub settings).

## 4. Athlete names and information

- Confirm every athlete's **name, date of birth, centre, discipline, photo, and
  publish consent** — especially for minors, whose photos must stay hidden until
  consent is recorded. Dates of birth and private details are never shown publicly.
- Admin location: About page → Athletes; Achievements → Athlete Profiles.

## 5. Championship participation and results

- Confirm each championship's **name, year, dates, venue, the association's role
  (conducted/participated), and every medal/result linked to it**, plus the age
  category bands (currently Sub-Junior 6–11, Junior 12–17, Senior 18–40+ as of
  1 January — unconfirmed, PRD Section 9 item 5).
- Confirm or replace the six sample calendar events seeded for November 2026–
  January 2027 (fixed public events, stored as demo records).
- Admin location: Achievements → Championships / Medal Records; calendar events
  are seeded demo records (see `FIXED_EVENTS` in `server/src/seed/seedData.js`).

## 6. Recognition and affiliation claims

- Confirm every **sports body listing** (name, recognition status claimed,
  governance role/note, website URL). Seeded listings carry a "Demo Record"
  badge and "to be confirmed" wording — no "Verified" or "Official" claim should
  be published until the association holds or verifies the documentation.
- Confirm every **affiliation** (organisation, type, reference number, validity
  period, description), **certificate** (code, title, athlete, event, issue date),
  **award** (title, recipient, event, year), and **sponsor/partner** entry.
- Admin location: Achievements → Certificates / Affiliations / Sports Bodies /
  Awards; Partners & Sponsors.

## 7. Official website address

- Confirm the **official domain** for the association website.
- Then set `SITE_URL` (and `CLIENT_URL`) in `server/.env` to that confirmed
  address. `SITE_URL` is **required in production** — the server refuses to start
  without it, and no assumed domain is used as a fallback in configuration,
  `robots.txt`, or the sitemap (the server generates `/sitemap.xml` from
  `SITE_URL`, falling back to the request host outside production).

## 8. Official enquiry email address

- Confirm the **inbox that should receive website enquiries** and set it as the
  recipient email in the Admin Panel (Contact → Enquiry Form settings). It is
  deliberately **unset by default**: enquiries are always saved in the Admin
  Panel (Messages), but no notification email is sent to any assumed address
  until a recipient is configured.
- Also confirm the sender identity/domain for outgoing mail (`EMAIL_FROM` in
  `server/.env`, blank by default) if email notifications are enabled with a
  real provider.

## Also to confirm

- Association **phone numbers, office address, office hours, and social links**
  (Contact settings; seeded values are placeholders).
- **News articles, gallery photos/videos, FAQs, and quiz questions** — replace
  seeded sample articles and images with real, consented content.
- **Logo and photographs** — supply the approved logo and real photographs
  (PRD Section 9, item 8).
- **Demo login accounts** — if an older seed was ever run on a shared database,
  rotate the five demo account passwords or delete those accounts and reseed
  (see "Secure first-time setup" in `README.md`).
