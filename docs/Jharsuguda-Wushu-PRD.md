# Product Requirements Document — Jharsuguda District Wushu Association Website and Admin Panel

> Markdown conversion of `Jharsuguda-Wushu-PRD.pdf` (Bootcamp 2026 · District Wushu
> Websites · Version 1.0 · 12 December 2026 · Status: Draft for team review, 16 pages).
> The original PDF is retained at the repository root until the owner confirms this
> Markdown version is complete. Footer page lines from the PDF are omitted; all
> requirements, tables and notes are preserved.

## 1. Overview

The Jharsuguda District Wushu Association (JDWA) needs a public website that presents the
association, its training centres, athletes, achievements, news and community, and an admin
panel that lets the association keep that content current without a developer. This document
merges the CMS data-field specification and the admin permissions homework into one reference
for design, build and review.

Product shape: a public single-page website (dark and light themes, pop-up panels for
training, championships and awards) plus an admin panel built on a permission-based model.
The same structure is reused for other district associations, each with its own site and
admin accounts.

## 2. Goals and Non-Goals

### Goals

| Goal                              | Description                                                                                                                                                               |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visitors find information fast    | Visitors can learn about Wushu and JDWA, find a training centre and its coach, see upcoming news, view achievements and contact the association.                          |
| Association edits its own content | Every heading, description, image, date, link, label and display setting that appears in Section 6 is an editable field, so no code change is needed for routine updates. |
| Safe, role-based administration   | Every admin action is controlled by a permission named `page.action`. Roles are data, so new roles can be added later without code changes.                               |
| One reusable pattern              | The page structure, field types and permission names are the same for every district association site.                                                                    |
| A credible, consistent design     | Consistent spacing, readable type, real photographs and clear navigation, following the lessons in Section 5.                                                             |

### Non-goals (this version)

| Non-goal                                  | Description                                                                                                                           |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Events page and event calendar admin      | Removed from the permissions scope in this version. Confirm whether the public Events section stays as fixed content (see Section 9). |
| Athlete ID cards and online registration  | Removed from this specification. Not editable by the association admin in this version.                                               |
| Navbar, footer, theme and logo editing    | The navbar and footer are fixed. Theme and logo are finalised by the platform admin only.                                             |
| Approval workflows                        | There is no approval step. If a role has the permission, the action happens directly.                                                 |
| Community polls, nominations and feedback | Not in scope. Only the Wushu quiz is included under Community.                                                                        |

## 3. Users, Roles and Access Model

| Role                             | Description and access                                                                                                                                                                                           |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visitor                          | Reads the public site, sends contact enquiries and plays the quiz. Cannot sign in.                                                                                                                               |
| Association admin (the district) | Works only on its own district website. Gets the permissions marked "Yes" in Section 7. Several admins per association are allowed (for example the secretary, a coach, a media volunteer and an office helper). |
| Platform admin (our side)        | Has every permission. Creates associations and their admin accounts and finalises the look (theme and logo).                                                                                                     |
| Future roles (for example staff) | Added later as a named set of permissions. Example: a media volunteer who can only manage photos and videos.                                                                                                     |

Access principles (already decided):

- Every feature is a permission. The website checks "does this user have `news.create`?", never "is this user an admin?".
- A role is just data: a named set of permissions.
- One association can have many admins, and an admin only ever sees their own association.
- Permission names are `page.action` in small letters, using one page word consistently (news, never newsposts).
- Five actions only: view, create, edit, hide/show and delete.
- Section type decides the actions: One gets view and edit; Many gets all five; Sent by visitors gets view and delete; Settings are for the platform admin only.
- Home page previews have no permissions of their own and follow the page they pull from.

## 4. Website Scope

Each page or section below has a requirement table in Section 6 and permissions in Section 7.
Content marked "Recommended, not on site yet" in Section 6 is not part of the current design
and is only built if the team agrees.

| Page            | Main content                                                                                                       | Editing model                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| A. Home         | Hero, latest updates ticker, previews of other pages                                                               | Hero and ticker editable; previews follow their source pages |
| B. About        | Association story, members, coaches, registered athletes                                                           | One About block; Many members, coaches and athletes          |
| C. Dojos        | Training centres, training sessions, training hub summary                                                          | Many centres and sessions; One summary                       |
| D. Achievements | Athlete achievements, championships, awards, medal statistics, certificates, affiliations, sports bodies, partners | Mostly Many; statistics are calculated                       |
| E. News         | News articles                                                                                                      | Many                                                         |
| F. Gallery      | Photographs, videos, photo albums                                                                                  | Many                                                         |
| G. Contact Us   | Contact details, map, enquiry form and visitor messages                                                            | One for details; messages are sent by visitors               |
| H. FAQs         | Frequently asked questions                                                                                         | Many                                                         |
| I. Community    | Wushu quiz                                                                                                         | Many                                                         |

## 5. Design Principles (Lessons from Teammates' Designs)

The same design review observations, now checked against the JDWA website. The first three
columns carry over from the Balangir report; the fourth is new.

| Teammate | What worked well / idea to consider     | Issues to learn from / improve                                                                                                                                                                                                                                                | Where JDWA stands (from its code)                                                                                                                                                   |
| -------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sudip    | Good overall layout and page structure. | Padding is inconsistent across sections; font size is too small. Maintain consistent spacing and improve readability.                                                                                                                                                         | All 13 sections share one section-padding style, so keep that. Text is often small: the 11px and 12px styles are used heavily. Raise body and label text to at least 14px and 12px. |
| Priya    | Good layout and well-composed frames.   | The homepage image looks overly AI-generated and can be improved with a more natural, suitable visual. The photos are externally hosted images from the design export.                                                                                                        | Replace the hero and all other images with real, consented JDWA photographs.                                                                                                        |
| Shreya   | Good visual hierarchy.                  | Homepage typography can be refined for stronger readability and visual consistency.                                                                                                                                                                                           | Three typefaces: Saira Stencil One, Plus Jakarta Sans and Lora. Keep stencil for the largest headings only and check the two-part hero headline on a phone.                         |
| Aditya   | Visually appealing overall design.      | The layout feels too cluttered; simplify content density and give important elements more breathing room.                                                                                                                                                                     | Highest risk area: 13 sections on one page, 6 main links, 12 quick links and a moving ticker. Move Athlete IDs, Community and the full records to their own pages.                  |
| Sristi   | Good layout and page composition.       | Navigation needs improvement so visitors can move through the website more intuitively. The main menu is hidden on narrow screens and there is no menu button. Quick links mix scrolling and pop-ups, and some highlight an unrelated main tab (Achievements lights up News). | —                                                                                                                                                                                   |
| Serene   | Good colour palette.                    | Negative spacing needs correction; homepage image should fit its frame properly; typography can be improved.                                                                                                                                                                  | Images are mostly set to fill their frames, which can crop heads and feet. Check each crop once the real photographs are in.                                                        |
| Sony     | Good colour palette.                    | Real-image treatment did not work well on the homepage in light mode; some content is redundant and visual hierarchy needs improvement.                                                                                                                                       | Dark mode is copper and charcoal, but light mode turns purple: pick one identity. Athletes appear in several places (achievements and the athlete registry).                        |

## 6. Functional Requirements and Data Fields

CMS rule: every editable heading, description, image, date, link, label or display setting
is a field. "One" means one editable content block; "Many" means repeatable records.
System-generated metadata (record IDs, Athlete IDs, calculated ages and counts, submission
timestamps) is intentionally excluded.

JDWA is a single long page with pop-up panels. "Page" below means the matching section or
panel. Each table is labelled with its current status:

| Status label                 | Meaning                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------ |
| In CMS                       | Editable today in the site's built-in admin panel (demo, saved in one browser only). |
| On site, not in CMS          | Visible on the site but written into the code. Needs to be added to the CMS.         |
| Recommended, not on site yet | In the Balangir specification or needed for launch; not part of this design.         |
| Visitor form                 | Entered by visitors, not by editors.                                                 |

† marks a field that the current CMS cannot edit (hard-coded or missing) inside a table
that is otherwise in the CMS.

### A. Home Page

#### Hero section — One | In CMS

Permissions: `hero.view`, `hero.edit`. Association admin: Yes.

| Field                               | Type            | Required | Example                                                                             |
| ----------------------------------- | --------------- | -------- | ----------------------------------------------------------------------------------- |
| Top tagline                         | Text            | Yes      | DISCIPLINE. COURAGE. COMMUNITY.                                                     |
| Main headline (line 1)              | Text            | Yes      | ROOTED IN DISCIPLINE.                                                               |
| Main headline (line 2)              | Text            | Yes      | BUILT FOR GREATNESS.                                                                |
| Association subtitle                | Text            | Yes      | Jharsuguda District Wushu Association                                               |
| Intro description                   | Long text       | Yes      | Discover the art of Wushu. Connect with our community…                              |
| Hero showcase photo                 | Image           | Yes      | Athlete performing a high side kick                                                 |
| Strip location label                | Text            | Yes      | JHARSUGUDA, ODISHA                                                                  |
| Strip disciplines label             | Text            | Yes      | SANDA + TAOLU                                                                       |
| Strip motto label                   | Text            | Yes      | STRENGTH THROUGH PRACTICE                                                           |
| Strip caption                       | Text            | No       | Official district showcase • Sanda & Taolu disciplines (click any photo to enlarge) |
| Hero photo title and description †  | Text            | No       | Wushu Athlete — High Side Kick                                                      |
| Hero photo alternative text †       | Text            | Yes      | Wushu athlete in red silk uniform performing a high side kick                       |
| Strip photographs †                 | Multiple images | No       | Sanda sparring; Taolu straight sword                                                |
| Strip photo title and description † | Text            | No       | Sanda — Full-Contact Sparring                                                       |
| Primary button label and link †     | Text + Link     | Yes      | Explore dojos → #dojos                                                              |
| Championships button label †        | Text            | No       | Championships                                                                       |
| Registration button label †         | Text            | No       | Online Registration                                                                 |

#### Latest updates ticker — Many | On site, not in CMS

Permissions: `ticker.view`, `ticker.create`, `ticker.edit`, `ticker.hide`, `ticker.delete`. Association admin: Yes.

| Field                  | Type                                                                                                         | Required | Example                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------------- |
| Strip label            | Text                                                                                                         | Yes      | LATEST UPDATES                                                                        |
| Tag                    | Choice: Championship / Registration / Training / Camp / Achievements / Selection / Association / Competition | Yes      | CHAMPIONSHIP                                                                          |
| Ticker message         | Text                                                                                                         | Yes      | District Wushu Championship — 20 January 2027 at District Stadium Complex, Jharsuguda |
| Click action           | Choice: Open event / Open article / Open registration                                                        | Yes      | Open event                                                                            |
| Linked record          | Choice: Select event or article                                                                              | No       | District Wushu Championship                                                           |
| Start date (new)       | Date                                                                                                         | No       | 1 January 2027                                                                        |
| End date (new)         | Date                                                                                                         | No       | 20 January 2027                                                                       |
| Priority (new)         | Choice: Normal / Important / Urgent                                                                          | No       | Important                                                                             |
| Show ticker item (new) | Yes/No                                                                                                       | Yes      | Yes                                                                                   |

Note: 8 messages today. Their text is typed separately from the event and article records,
so editing an event does not update the ticker.

#### Home page preview rules — One | On site, not in CMS

Permissions: none of its own (previews use the permissions of the page they pull from). Association admin: Yes.

| Field                           | Type                   | Required | Example                             |
| ------------------------------- | ---------------------- | -------- | ----------------------------------- |
| Latest news cards shown         | Number                 | Yes      | 3 (first three in the article list) |
| FAQs shown in accordion         | Number                 | Yes      | 4 (first four in the FAQ list)      |
| Awards named in summary list    | Number                 | Yes      | 3 (first three awards)              |
| Featured record selection (new) | Choice: Select records | No       | Pin the championship article        |
| Gallery and member order (new)  | Number                 | No       | 1                                   |

### B. About Page (About, Members and Athletes)

#### About the Association — One | In CMS

Permissions: `about.view`, `about.edit`. Association admin: Yes.

| Field                | Type            | Required | Example                                                              |
| -------------------- | --------------- | -------- | -------------------------------------------------------------------- |
| Section heading      | Text            | Yes      | More than a sport. A way forward.                                    |
| Lead statement       | Long text       | Yes      | A home for Wushu in Jharsuguda…                                      |
| Our history          | Long text       | Yes      | The Jharsuguda District Wushu Association is dedicated to promoting… |
| Vision and mission   | Long text       | Yes      | To nurture confident athletes through disciplined training…          |
| Objective 01         | Text            | Yes      | Make Wushu accessible                                                |
| Objective 02         | Text            | Yes      | Support athletes and coaches                                         |
| Objective 03         | Text            | Yes      | Build a culture of sportsmanship                                     |
| Showcase photographs | Multiple images | No       | Training hall; group practice; trophy shelf                          |

#### About Wushu — One | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field                   | Type            | Required | Example                                                                        |
| ----------------------- | --------------- | -------- | ------------------------------------------------------------------------------ |
| Section heading         | Text            | Yes      | About Wushu                                                                    |
| Introduction            | Long text       | Yes      | Wushu is a Chinese martial art practised through forms and combat disciplines. |
| History / background    | Long text       | No       | Development of Wushu as an international sport                                 |
| Discipline descriptions | Long text       | No       | Taolu focuses on routines; Sanda is a combat sport.                            |
| Feature images          | Multiple images | No       | taolu-demo.jpg; sanda-training.jpg                                             |
| External reference link | Link            | No       | https://www.iwuf.org                                                           |

Note: Today this information appears only inside the FAQs.

#### Association members / organisation chart — Many | In CMS

Permissions: `members.view`, `members.create`, `members.edit`, `members.hide`, `members.delete`. Association admin: Yes.

| Field               | Type                                                                                                       | Required | Example                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------- |
| Full name           | Text                                                                                                       | Yes      | Rajesh Kumar Patel                        |
| Designation         | Choice: President / Vice President / General Secretary / Joint Secretary / Treasurer / Executive Committee | Yes      | President                                 |
| Age / status note   | Text                                                                                                       | No       | To be updated                             |
| Role biography      | Long text                                                                                                  | Yes      | Leads the association's strategic vision… |
| Contact information | Text                                                                                                       | Yes      | Via Association Office (+91 98610 00003)  |
| Profile photograph  | Image                                                                                                      | Yes      | member-portrait.jpg                       |
| Display order †     | Number                                                                                                     | No       | 1                                         |
| Show member †       | Yes/No                                                                                                     | Yes      | Yes                                       |

Note: 7 members today. The chart places records by their position in the list, not by designation.

#### Coaches — Many | In CMS

Permissions: `coaches.view`, `coaches.create`, `coaches.edit`, `coaches.hide`, `coaches.delete`. Association admin: Yes.

| Field                    | Type      | Required | Example                                                                    |
| ------------------------ | --------- | -------- | -------------------------------------------------------------------------- |
| Coach name               | Text      | Yes      | Coach Amit Kumar                                                           |
| Designation              | Text      | Yes      | Head Taolu & Conditioning Coach                                            |
| Coaching experience      | Text      | Yes      | 11 Years Coaching Experience                                               |
| Assigned training centre | Text      | Yes      | Jharsuguda Martial Arts Academy (Sarbahal)                                 |
| Coaching bio             | Long text | Yes      | Specialises in Changquan, Jianshu and youth foundational stance mechanics. |
| Coach photograph         | Image     | Yes      | coach-portrait.jpg                                                         |
| Certification details †  | Text      | No       | Coaching certificate name and number                                       |

#### Registered athletes — Many | In CMS

Permissions: `athletes.view`, `athletes.create`, `athletes.edit`, `athletes.hide`, `athletes.delete`. Association admin: Yes.

| Field                    | Type                                                                         | Required | Example                             |
| ------------------------ | ---------------------------------------------------------------------------- | -------- | ----------------------------------- |
| Athlete full name        | Text                                                                         | Yes      | Aarav Sharma                        |
| Date of birth (private)  | Date                                                                         | Yes      | 14 May 2010                         |
| Affiliated dojo / centre | Choice: Jharsuguda Martial Arts Academy / Brajrajnagar Wushu Training Centre | Yes      | Jharsuguda Martial Arts Academy     |
| Primary discipline       | Text                                                                         | Yes      | Taolu (Changquan & Jianshu)         |
| Athlete photograph       | Image                                                                        | Yes      | student-id-photo.jpg                |
| Publish consent (new)    | Yes/No                                                                       | Yes      | Yes (parent or guardian for minors) |

Note: 13 records; one (Vikram Mahato) has no date of birth and shows "Needs Updating".
Coach is assigned automatically from the centre.

#### Association brochure — One | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field               | Type      | Required | Example                                         |
| ------------------- | --------- | -------- | ----------------------------------------------- |
| Section heading     | Text      | Yes      | Association Brochure                            |
| Brochure title      | Text      | Yes      | JDWA — Information Brochure                     |
| Description         | Long text | No       | Activities and district-level Wushu initiatives |
| Cover image         | Image     | No       | brochure-cover.jpg                              |
| Brochure file / URL | Link      | Yes      | https://example.org/jdwa-brochure.pdf           |
| Button label        | Text      | No       | View Brochure                                   |
| Open in new tab     | Yes/No    | No       | Yes                                             |

#### Testimonials — Many | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field                      | Type                                 | Required | Example                                             |
| -------------------------- | ------------------------------------ | -------- | --------------------------------------------------- |
| Person name / display name | Text                                 | Yes      | Illustrative: Parent, Sarbahal Centre               |
| Role                       | Choice: Athlete / Parent / Supporter | No       | Parent                                              |
| Testimonial text           | Long text                            | Yes      | Illustrative feedback about training at the centre. |
| Photograph                 | Image                                | No       | testimonial.jpg                                     |
| Display order              | Number                               | No       | 1                                                   |
| Publication status         | Choice: Draft / Published / Hidden   | Yes      | Draft                                               |

### C. Dojos Page (Training Centres and Sessions)

#### Training centre directory — Many | In CMS

Permissions: `dojos.view`, `dojos.create`, `dojos.edit`, `dojos.hide`, `dojos.delete`. Association admin: Yes.

| Field                                | Type                               | Required | Example                                                  |
| ------------------------------------ | ---------------------------------- | -------- | -------------------------------------------------------- |
| Centre tag                           | Text                               | Yes      | CENTRE 01 • AFFILIATED DOJO                              |
| Training centre name                 | Text                               | Yes      | Jharsuguda Martial Arts Academy                          |
| Full address                         | Text                               | Yes      | Sarbahal, Jharsuguda, Odisha                             |
| Area / town                          | Text                               | Yes      | Sarbahal, Jharsuguda                                     |
| Head coach name                      | Text                               | Yes      | Coach Amit Kumar                                         |
| Contact phone                        | Text                               | Yes      | +91 98610 00001 (demo)                                   |
| Training hours                       | Text                               | No       | Mon – Sat • 06:00 AM – 08:30 AM & 05:00 PM – 07:30 PM    |
| Centre photograph                    | Image                              | Yes      | training-centre.jpg (stored, but not shown in the table) |
| Map location (bounding box or URL) † | Link                               | No       | 83.99,21.84,84.03,21.87                                  |
| Contact email †                      | Text                               | No       | centre@example.org                                       |
| Centre overview †                    | Long text                          | Yes      | Illustrative overview of the centre and its activities   |
| Facility photographs †               | Multiple images                    | No       | facility-01.jpg; facility-02.jpg                         |
| Contact button label †               | Text                               | No       | Contact centre                                           |
| Disciplines offered †                | Choice: Taolu / Sanda / Both       | No       | Both                                                     |
| Facilities †                         | Long text                          | No       | Training floor, changing area, practice equipment        |
| Publication status †                 | Choice: Draft / Published / Hidden | Yes      | Published                                                |

Note: 2 centres listed. The site shows the head coach name; the Balangir specification
excluded instructor names (?).

#### Training sessions — Many | In CMS

Permissions: `sessions.view`, `sessions.create`, `sessions.edit`, `sessions.hide`, `sessions.delete`. Association admin: Yes.

| Field                  | Type                                                                                                              | Required | Example                                             |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------- |
| Session title          | Text                                                                                                              | Yes      | Morning Taolu Stances & Changquan Conditioning      |
| Session date           | Text (should be Date)                                                                                             | Yes      | 12 January 2027                                     |
| Time window            | Text                                                                                                              | Yes      | 06:00 AM – 08:00 AM                                 |
| Academy / centre       | Choice: Jharsuguda Martial Arts Academy / Brajrajnagar Wushu Training Centre / Belpahar Youth Wushu Centre (Demo) | Yes      | Jharsuguda Martial Arts Academy                     |
| Location               | Text                                                                                                              | Yes      | Sarbahal, Jharsuguda, Odisha                        |
| Assigned coach         | Text                                                                                                              | Yes      | Coach Amit Kumar                                    |
| Category               | Text                                                                                                              | Yes      | Taolu • Junior & Senior                             |
| Participating trainees | Number                                                                                                            | Yes      | 34                                                  |
| Status                 | Choice: Upcoming / Completed                                                                                      | Yes      | Upcoming                                            |
| Session description    | Long text                                                                                                         | Yes      | Foundational horse-stance endurance, jumping kicks… |
| Session photograph     | Image                                                                                                             | Yes      | session.jpg                                         |

Note: 5 sessions: 3 upcoming, 2 completed.

#### Training hub summary and schedule — One | On site, not in CMS

Permissions: `traininghub.view`, `traininghub.edit`. Association admin: Yes.

| Field                        | Type      | Required | Example                                                                        |
| ---------------------------- | --------- | -------- | ------------------------------------------------------------------------------ |
| Panel heading                | Text      | Yes      | Training Centres, Schedules & Sessions                                         |
| Number of centres            | Number    | Yes      | 3 (the directory lists 2)                                                      |
| Registered trainees          | Number    | Yes      | 118 (demo)                                                                     |
| Weekly schedule              | Long text | Yes      | Mon/Wed/Fri: Taolu Forms (6:00 AM) • Tue/Thu/Sat: Sanda Conditioning (5:30 PM) |
| Monthly schedule and coaches | Long text | No       | 1st Sunday: Inter-Academy Assessment                                           |

#### Dojo search and location filter — One | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field                     | Type                                       | Required | Example                 |
| ------------------------- | ------------------------------------------ | -------- | ----------------------- |
| Search box label          | Text                                       | No       | Search training centres |
| Location value for filter | Choice: Sarbahal / Brajrajnagar / Belpahar | Yes      | Sarbahal                |
| Show filters              | Yes/No                                     | No       | Yes                     |

#### Dojo-specific gallery — Many per dojo | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field                 | Type                       | Required | Example                                      |
| --------------------- | -------------------------- | -------- | -------------------------------------------- |
| Media title / caption | Text                       | Yes      | Group practice session                       |
| Media type            | Choice: Photograph / Video | Yes      | Photograph                                   |
| Media file            | Image                      | Yes      | dojo-session.jpg                             |
| Video URL             | Link                       | No       | https://example.org/dojo-video               |
| Alternative text      | Text                       | Yes      | Wushu trainees practising in a training hall |
| Display order         | Number                     | No       | 1                                            |

#### Dojo-specific testimonials — Many per dojo | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field               | Type                                                  | Required | Example                                          |
| ------------------- | ----------------------------------------------------- | -------- | ------------------------------------------------ |
| Name / display name | Text                                                  | Yes      | Illustrative: Trainee                            |
| Relationship        | Choice: Trainee / Parent / Guardian / Visitor / Other | Yes      | Trainee                                          |
| Testimonial text    | Long text                                             | Yes      | Illustrative feedback about the training centre. |
| Profile image       | Image                                                 | No       | dojo-testimonial.jpg                             |
| Publication status  | Choice: Pending / Published / Rejected                | Yes      | Pending                                          |

### D. Achievements Page (Achievements, Awards and Recognition)

#### Athlete achievement profiles — Many | In CMS

Permissions: `achievements.view`, `achievements.create`, `achievements.edit`, `achievements.hide`, `achievements.delete`. Association admin: Yes.

| Field                        | Type                                               | Required | Example                                                    |
| ---------------------------- | -------------------------------------------------- | -------- | ---------------------------------------------------------- |
| Athlete full name            | Text                                               | Yes      | Aarav Sharma                                               |
| Primary medal tier           | Choice: Gold / Silver / Bronze                     | Yes      | Gold                                                       |
| Discipline / event           | Text                                               | Yes      | Taolu (Changquan & Jianshu)                                |
| Age category                 | Choice: Sub-Junior (U-14) / Junior (U-17) / Senior | Yes      | Junior (U-17)                                              |
| Active achievement years     | Text                                               | Yes      | 2024 – 2025                                                |
| Achievement story            | Long text                                          | Yes      | Began training at Jharsuguda Martial Arts Academy in 2022. |
| Athlete photograph           | Image                                              | Yes      | student-portrait.jpg                                       |
| Awards received †            | Choice: Select awards                              | No       | Best Wushu Athlete Award (2025)                            |
| Additional photographs †     | Multiple images                                    | No       | podium.jpg; team-photo.jpg                                 |
| Certificate / proof image †  | Image                                              | No       | certificate.jpg                                            |
| Related news or video link † | Link                                               | No       | https://example.org/achievement-video                      |

Note: 12 profiles. Link each profile to its athlete registry record so name, category and
discipline are entered once.

#### Championship medal history — Many per athlete | On site, not in CMS

Permissions: `medals.view`, `medals.create`, `medals.edit`, `medals.hide`, `medals.delete`. Association admin: Yes.

| Field                  | Type                           | Required | Example                              |
| ---------------------- | ------------------------------ | -------- | ------------------------------------ |
| Championship           | Choice: Select championship    | Yes      | Odisha State Wushu Championship 2025 |
| Year                   | Number                         | Yes      | 2025                                 |
| Event                  | Text                           | Yes      | Junior Changquan                     |
| Achievement date (new) | Date                           | Yes      | 16 November 2025                     |
| Medal                  | Choice: Gold / Silver / Bronze | Yes      | Gold                                 |

#### Championships — Many | In CMS

Permissions: `championships.view`, `championships.create`, `championships.edit`, `championships.hide`, `championships.delete`. Association admin: Yes.

| Field                                | Type                             | Required | Example                                                                            |
| ------------------------------------ | -------------------------------- | -------- | ---------------------------------------------------------------------------------- |
| Championship name                    | Text                             | Yes      | Odisha State Wushu Championship 2025                                               |
| Association role                     | Choice: Conducted / Participated | Yes      | Participated                                                                       |
| Championship dates                   | Text                             | Yes      | 14–16 November 2025                                                                |
| Venue                                | Text                             | Yes      | Kalinga Indoor Stadium                                                             |
| City / state                         | Text                             | Yes      | Bhubaneswar, Odisha                                                                |
| Overview description                 | Long text                        | Yes      | State-level championship bringing together top district squads in Taolu and Sanda. |
| Event highlights                     | Long text                        | Yes      | Medal summary for the Jharsuguda squad                                             |
| Championship photograph              | Image                            | Yes      | championship.jpg                                                                   |
| Participating athletes and results † | Choice: Select medal records     | No       | Aarav Sharma (Gold - Changquan)                                                    |

Note: 5 championships: 2 conducted; the "Participated" counter shows all 5.

#### Awards — Many | In CMS

Permissions: `awards.view`, `awards.create`, `awards.edit`, `awards.hide`, `awards.delete`. Association admin: Yes.

| Field             | Type      | Required | Example                                                                  |
| ----------------- | --------- | -------- | ------------------------------------------------------------------------ |
| Award title       | Text      | Yes      | Best Wushu Athlete Award                                                 |
| Recipient name    | Text      | Yes      | Aarav Sharma                                                             |
| Category / role   | Text      | Yes      | Junior Athlete (U-17) • Taolu                                            |
| Year received     | Number    | Yes      | 2025                                                                     |
| Associated event  | Text      | Yes      | Odisha State Wushu Championship 2025                                     |
| Award description | Long text | Yes      | Awarded for multiple gold medals across state and district Taolu events. |
| Award photograph  | Image     | Yes      | award.jpg                                                                |

Note: 7 awards. The "Explore 7 Awards" button text is hard-coded.

#### Medal statistics and filters — One | On site, not in CMS

Permissions: `medalstats.view`, `medalstats.edit`. Association admin: Yes.

| Field                                    | Type      | Required | Example                                           |
| ---------------------------------------- | --------- | -------- | ------------------------------------------------- |
| Statistics heading                       | Text      | Yes      | Championships & Medal Statistics                  |
| Introductory text                        | Long text | No       | Calculated from championship and athlete records. |
| Medal filter labels                      | Text      | Yes      | All Winners; Gold, Silver, Bronze Medal Winners   |
| Search placeholder                       | Text      | No       | Search athlete name...                            |
| Show championship and year filters (new) | Yes/No    | No       | Yes                                               |
| Show medal totals and breakdowns (new)   | Yes/No    | No       | Yes                                               |

Note: Current calculated totals (demo): 5 championships, 8 gold, 7 silver, 7 bronze,
22 medals. These are not typed in by editors.

#### Certificates — Many | In CMS

Permissions: `certificates.view`, `certificates.create`, `certificates.edit`, `certificates.hide`, `certificates.delete`. Association admin: Yes.

| Field                     | Type                                                                   | Required | Example                                           |
| ------------------------- | ---------------------------------------------------------------------- | -------- | ------------------------------------------------- |
| Certificate title         | Text                                                                   | Yes      | Gold Medal Achievement Certificate                |
| Athlete name              | Text                                                                   | Yes      | Aarav Sharma                                      |
| Issuing organisation      | Text                                                                   | Yes      | Jharsuguda District Wushu Association (DEMO)      |
| Event / achievement       | Text                                                                   | Yes      | District Wushu Championship 2025 — Junior Jianshu |
| Issue date                | Text (should be Date)                                                  | Yes      | 19 August 2025                                    |
| Certificate border style  | Choice: Gold / Silver / Bronze / Champagne / Copper / Burnished copper | Yes      | Gold                                              |
| Certificate scan / file † | Image                                                                  | No       | certificate.jpg                                   |

Note: 8 demo certificates drawn by the site itself, signed by "President (Demo)".
Use scans of real certificates.

#### Affiliations — Many | In CMS

Permissions: `affiliations.view`, `affiliations.create`, `affiliations.edit`, `affiliations.hide`, `affiliations.delete`. Association admin: Yes.

| Field                 | Type                  | Required | Example                                |
| --------------------- | --------------------- | -------- | -------------------------------------- |
| Organisation name     | Text                  | Yes      | Odisha State Wushu Association         |
| Affiliation type      | Text                  | Yes      | State-Level Wushu Affiliation (DEMO)   |
| Reference number      | Text                  | Yes      | DEMO-AFF-OSWA-2024-018                 |
| Affiliation date      | Text (should be Date) | Yes      | 12 April 2024                          |
| Validity period       | Text                  | Yes      | Valid through March 2027 (DEMO)        |
| Description           | Long text             | Yes      | Sample state-level affiliation record. |
| Supporting document † | Image                 | No       | affiliation-letter.jpg                 |

Note: 4 demo records.

#### Recognised sports bodies — Many | In CMS

Permissions: `sportsbodies.view`, `sportsbodies.create`, `sportsbodies.edit`, `sportsbodies.hide`, `sportsbodies.delete`. Association admin: Yes.

| Field                     | Type                                                                                                       | Required | Example                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------- |
| Body / federation name    | Text                                                                                                       | Yes      | International Wushu Federation (IWUF)                           |
| Verification status badge | Choice: Verified Governing Body / Verified National Federation / Verified National Framework / Demo Record | Yes      | Verified Governing Body                                         |
| Governance role           | Text                                                                                                       | Yes      | Global federation governing Taolu & Sanda competition rules.    |
| Governance note           | Long text                                                                                                  | Yes      | Listed for reference only; does not imply district affiliation. |
| Official website URL      | Link                                                                                                       | No       | https://www.iwuf.org                                            |

Note: 4 records. Check every "Verified" badge and web address before launch (?).

#### Partners and supporters summary — One | In CMS

Permissions: `partners.view`, `partners.edit`. Association admin: Yes.

| Field                        | Type      | Required | Example                                                                                                                                         |
| ---------------------------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Partners and supporters list | Long text | Yes      | Community Sports Supporters / Local Training Partners / Youth Development Supporters / Sports Equipment Partners / Community Outreach Partners. |

#### Footer sponsors and partners — Many | On site, not in CMS

Permissions: `sponsors.view`, `sponsors.create`, `sponsors.edit`, `sponsors.hide`, `sponsors.delete`. Association admin: Yes.

| Field              | Type                                                                                   | Required | Example                                                                  |
| ------------------ | -------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------ |
| Name               | Text                                                                                   | Yes      | JDWA Supporting Sponsor (Sample)                                         |
| Category           | Choice: Title / Gold / Supporting Sponsor / Training / Community Partner / Sports Body | Yes      | Supporting Sponsor                                                       |
| Icon               | Choice: Select icon                                                                    | No       | workspace_premium                                                        |
| Description        | Long text                                                                              | Yes      | Illustrative sample sponsor supporting training kits and athlete travel. |
| Logo (new)         | Image                                                                                  | Yes      | partner-logo.png                                                         |
| Website link (new) | Link                                                                                   | No       | https://example.org                                                      |
| Show on site (new) | Yes/No                                                                                 | Yes      | No until confirmed                                                       |

Note: 3 sample sponsors and 3 sample partners.

### E. News Page

#### News articles — Many | In CMS

Permissions: `news.view`, `news.create`, `news.edit`, `news.hide`, `news.delete`. Association admin: Yes.

| Field                    | Type                                                          | Required | Example                                                                        |
| ------------------------ | ------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------ |
| Article category         | Choice: Training / Association / Achievements / Championships | Yes      | Training                                                                       |
| Display month / year     | Text                                                          | Yes      | Dec 2026                                                                       |
| Article title            | Text                                                          | Yes      | Inside a Wushu training session                                                |
| Short summary            | Long text                                                     | Yes      | A closer look at the focus, technique and teamwork behind every practice.      |
| Full article body        | Long text                                                     | No       | Every morning at both training centres begins with structured mobility drills. |
| Cover photograph         | Image                                                         | Yes      | article-cover.jpg                                                              |
| Publication date †       | Date                                                          | Yes      | 10 December 2026                                                               |
| Additional photographs † | Multiple images                                               | No       | news-01.jpg; news-02.jpg                                                       |
| Author / source label †  | Text                                                          | No       | JDWA Editorial Team                                                            |
| Publication status †     | Choice: Draft / Published / Archived                          | Yes      | Published                                                                      |

Note: 6 articles.

#### Announcements / notices — Many | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field              | Type                                                 | Required | Example                                |
| ------------------ | ---------------------------------------------------- | -------- | -------------------------------------- |
| Notice title       | Text                                                 | Yes      | District Selection Trial Notice        |
| Notice summary     | Long text                                            | Yes      | Important information for participants |
| Notice poster      | Image                                                | No       | notice-poster.jpg                      |
| Attachment link    | Link                                                 | No       | https://example.org/notice.pdf         |
| Issue date         | Date                                                 | Yes      | 10 January 2027                        |
| Closing date       | Date                                                 | No       | 20 January 2027                        |
| Category           | Choice: Registration / Trial / Competition / General | Yes      | Trial                                  |
| Priority           | Choice: Normal / Important / Urgent                  | No       | Important                              |
| Publication status | Choice: Draft / Published / Expired                  | Yes      | Draft                                  |

#### Article archive, details and media — One / Many per article | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field                        | Type                    | Required | Example                             |
| ---------------------------- | ----------------------- | -------- | ----------------------------------- |
| Related article links        | Choice: Select articles | No       | Building our Wushu community        |
| Pull quote                   | Text                    | No       | Illustrative quote from the article |
| Show share controls          | Yes/No                  | No       | Yes                                 |
| Show related articles        | Yes/No                  | No       | Yes                                 |
| Related link label and URL   | Text + Link             | No       | Read official update                |
| Detail-page display heading  | Text                    | No       | Article                             |
| Media type                   | Choice: Image / Video   | Yes      | Image                               |
| Media file or video URL      | Image / Link            | No       | news-gallery-01.jpg                 |
| Caption and alternative text | Text                    | No       | Wushu athletes at a district event  |

Note: The article archive already has search and a category filter; no extra fields are
needed for those.

### F. Gallery Page

#### Photographs — Many | In CMS

Permissions: `photos.view`, `photos.create`, `photos.edit`, `photos.hide`, `photos.delete`. Association admin: Yes.

| Field                | Type                                      | Required | Example                                                               |
| -------------------- | ----------------------------------------- | -------- | --------------------------------------------------------------------- |
| Album category       | Choice: Championships / Training / Awards | Yes      | Championships                                                         |
| Photo title          | Text                                      | Yes      | Podium Moments                                                        |
| Short subtitle       | Text                                      | Yes      | Medalists & team spirit                                               |
| Lightbox description | Long text                                 | Yes      | Athletes celebrating podium finishes at the state-level championship. |
| Photograph           | Image                                     | Yes      | podium.jpg                                                            |
| Alternative text †   | Text                                      | Yes      | Athletes standing on a medal podium                                   |
| Display order †      | Number                                    | No       | 1                                                                     |

Note: 6 photographs.

#### Videos — Many | In CMS

Permissions: `videos.view`, `videos.create`, `videos.edit`, `videos.hide`, `videos.delete`. Association admin: Yes.

| Field               | Type      | Required | Example                                                                        |
| ------------------- | --------- | -------- | ------------------------------------------------------------------------------ |
| Video title         | Text      | Yes      | Taolu Forms & Sword Showcase                                                   |
| Duration (MM:SS)    | Text      | Yes      | 02:45                                                                          |
| Short subtitle      | Text      | Yes      | District selection routine highlights                                          |
| Video description   | Long text | Yes      | Junior and senior Taolu athletes demonstrating Jianshu and Changquan routines. |
| Video thumbnail     | Image     | Yes      | taolu-thumb.jpg                                                                |
| Video file or URL † | Link      | Yes      | https://example.org/taolu.mp4                                                  |

Note: 4 video cards.

#### Photo albums — Many | On site, not in CMS

Permissions: `albums.view`, `albums.create`, `albums.edit`, `albums.hide`, `albums.delete`. Association admin: Yes.

| Field            | Type                                      | Required | Example                                                             |
| ---------------- | ----------------------------------------- | -------- | ------------------------------------------------------------------- |
| Section          | Choice: Achievements / Recognition / FAQs | Yes      | Achievements                                                        |
| Photograph       | Image                                     | Yes      | coach-mentoring.jpg                                                 |
| Title            | Text                                      | Yes      | Technical Workshop & Coaching                                       |
| Description      | Long text                                 | No       | Coach mentoring athletes on stance mechanics and scoring standards. |
| Alternative text | Text                                      | Yes      | Coach mentoring Wushu athletes                                      |
| Display order    | Number                                    | No       | 1                                                                   |

Note: Three photographs under each of the three sections (9 in total).

### G. Contact Us Page

#### Association contact information — One | In CMS

Permissions: `contact.view`, `contact.edit`. Association admin: Yes.

| Field                          | Type      | Required | Example                                                                                                                      |
| ------------------------------ | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Section heading                | Text      | Yes      | Step onto the mat.                                                                                                           |
| Intro prompt                   | Long text | Yes      | Have a question about training, events or the association? Send us a message.                                                |
| Association office details     | Long text | Yes      | Jharsuguda District Wushu Association, Jharsuguda Town, Odisha - 768201, +91 98610 00003 (demo), contact@jharsugudawushu.org |
| Social profiles (one per line) | Long text | Yes      | Instagram @jharsugudawushu↗                                                                                                  |
| Location card details          | Long text | Yes      | Jharsuguda Town, Jharsuguda District, Odisha - 768201                                                                        |
| Office hours †                 | Text      | No       | Mon – Sat • 10:00 AM – 06:00 PM (in code, not displayed)                                                                     |

#### Phone and email entries — Many | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field         | Type                  | Required | Example                |
| ------------- | --------------------- | -------- | ---------------------- |
| Contact label | Text                  | Yes      | General Enquiries      |
| Contact type  | Choice: Phone / Email | Yes      | Phone                  |
| Contact value | Text                  | Yes      | +91 98610 00003 (demo) |
| Display order | Number                | No       | 1                      |
| Show contact  | Yes/No                | Yes      | Yes                    |

#### Map — One | On site, not in CMS

Permissions: `map.view`, `map.edit`. Association admin: Yes.

| Field                              | Type   | Required | Example                 |
| ---------------------------------- | ------ | -------- | ----------------------- |
| Map section heading                | Text   | No       | Find us here.           |
| Map location (bounding box or URL) | Link   | Yes      | 83.98,21.84,84.04,21.88 |
| Map button label                   | Text   | No       | Open map                |
| Show map (new)                     | Yes/No | No       | Yes                     |

#### Enquiry form configuration — One | On site, not in CMS

Permissions: `enquiryform.view`, `enquiryform.edit`. Association admin: Yes.

| Field                 | Type                                                                                     | Required | Example                                                   |
| --------------------- | ---------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------- |
| Form heading          | Text                                                                                     | Yes      | Send an enquiry                                           |
| Full name field       | Yes/No                                                                                   | Yes      | Enabled, required                                         |
| Email address field   | Yes/No                                                                                   | Yes      | Enabled, required                                         |
| Phone field           | Yes/No                                                                                   | No       | Enabled, optional                                         |
| Enquiry type options  | Choice: Training & Dojo Admission / Events & Championships / General Association Enquiry | Yes      | Training & Dojo Admission                                 |
| Message field         | Yes/No                                                                                   | Yes      | Enabled, required                                         |
| Consent note          | Long text                                                                                | Yes      | By sending, you agree to be contacted about your enquiry. |
| Submit button label   | Text                                                                                     | Yes      | Send message                                              |
| Success message       | Text                                                                                     | Yes      | Thank you — your enquiry has been recorded.               |
| Recipient email (new) | Text                                                                                     | Yes      | enquiries@example.org                                     |

#### Visitor enquiry submissions — Many submissions | Visitor form

Permissions: `messages.view`, `messages.delete` (visitors create these). Association admin: Yes.

| Field         | Type                                | Required | Example                                                 |
| ------------- | ----------------------------------- | -------- | ------------------------------------------------------- |
| Full name     | Text                                | Yes      | Illustrative: Riya Das                                  |
| Email address | Text                                | Yes      | riya@example.com                                        |
| Phone         | Text                                | No       | +91 00000 00000                                         |
| Enquiry type  | Choice: Training / Events / General | Yes      | Training                                                |
| Message       | Long text                           | Yes      | Please share information about nearby training centres. |

### H. FAQs

#### Frequently asked questions — Many | In CMS

Permissions: `faqs.view`, `faqs.create`, `faqs.edit`, `faqs.hide`, `faqs.delete`. Association admin: Yes.

| Field                | Type                                                                                                                      | Required | Example                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------ |
| FAQ category         | Choice: Introduction & History / Styles & Techniques / Training, Safety & Equipment / Competitions & Rules / Achievements | Yes      | Introduction & History                                                         |
| Question             | Text                                                                                                                      | Yes      | What is Wushu?                                                                 |
| Answer               | Long text                                                                                                                 | Yes      | Wushu is a Chinese martial art practised through forms and combat disciplines. |
| Display order †      | Number                                                                                                                    | No       | 1                                                                              |
| Publication status † | Choice: Draft / Published / Hidden                                                                                        | Yes      | Published                                                                      |
| Featured question †  | Yes/No                                                                                                                    | No       | Yes                                                                            |

Note: 10 questions; the first 4 appear on the page.

#### Ask a question form — One | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field                         | Type      | Required | Example                                             |
| ----------------------------- | --------- | -------- | --------------------------------------------------- |
| Form heading                  | Text      | Yes      | Ask a Question                                      |
| Introductory text             | Long text | No       | Submit your question for review by the association. |
| Name and email fields enabled | Yes/No    | Yes      | Yes                                                 |
| Question field label          | Text      | Yes      | Your Question                                       |
| Submit button label           | Text      | Yes      | Submit Question                                     |
| Confirmation message          | Text      | Yes      | Your question has been submitted for review.        |
| Notification email            | Text      | Yes      | faq@example.org                                     |

#### Visitor-submitted questions (review before publication) — Many submissions | Recommended, not on site yet

Permissions: to be defined if this section is built.

| Field           | Type                                  | Required | Example                                          |
| --------------- | ------------------------------------- | -------- | ------------------------------------------------ |
| Visitor name    | Text                                  | Yes      | Illustrative: Aman Sahu                          |
| Visitor email   | Text                                  | Yes      | aman@example.com                                 |
| Question        | Long text                             | Yes      | What should a beginner bring to a first session? |
| Review decision | Choice: Pending / Approved / Rejected | Yes      | Pending                                          |

### I. Community Engagement

#### Wushu quiz — Many | In CMS

Permissions: `quiz.view`, `quiz.create`, `quiz.edit`, `quiz.hide`, `quiz.delete`. Association admin: Yes.

| Field            | Type                                       | Required | Example                                                                 |
| ---------------- | ------------------------------------------ | -------- | ----------------------------------------------------------------------- |
| Difficulty level | Choice: Beginner / Intermediate / Advanced | Yes      | Beginner                                                                |
| Quiz question    | Text                                       | Yes      | What is the elevated competition platform used in Sanda called?         |
| Option A         | Text                                       | Yes      | Tatami                                                                  |
| Option B         | Text                                       | Yes      | Lei Tai                                                                 |
| Option C         | Text                                       | Yes      | Dojang                                                                  |
| Option D         | Text                                       | Yes      | Ring Mat                                                                |
| Correct answer   | Choice: A / B / C / D                      | Yes      | B                                                                       |
| Explanation      | Long text                                  | Yes      | Sanda bouts are contested on an elevated platform known as the Lei Tai. |

Note: 9 questions, 3 per level. The CMS currently asks for the answer as 0 to 3; show A to D instead.

## 7. Admin Permissions Matrix

A permission is one thing a user may do in the admin panel, written as `page.action`. A role
is a named set of permissions. The platform admin has every permission. The association
admin works only on the Jharsuguda website and gets the permissions marked "Yes" below.

| Type of section  | Permissions it gets                              |
| ---------------- | ------------------------------------------------ |
| One              | view, edit                                       |
| Many             | view, create, edit, hide (includes show), delete |
| Sent by visitors | view, delete                                     |
| Navbar menu      | view, edit (the pages are fixed)                 |
| Settings (look)  | Platform admin only                              |

Every feature is checked by its permission, not by whether the user is "an admin". An
association can have several admins, new roles need no code change and there is no approval
step. Home page previews use the permissions of the page they pull from, so they have none
of their own.

A "?" marks a row to decide together in the team meeting.

### Home

| Page or section       | Type | Permissions                                                         | Assoc. admin? | Why (only if "No") |
| --------------------- | ---- | ------------------------------------------------------------------- | ------------- | ------------------ |
| Hero                  | One  | hero.view, hero.edit                                                | Yes           | —                  |
| Latest updates ticker | Many | ticker.view, ticker.create, ticker.edit, ticker.hide, ticker.delete | Yes           | —                  |

### About, Members and Athletes

| Page or section       | Type | Permissions                                                                   | Assoc. admin? | Why (only if "No") |
| --------------------- | ---- | ----------------------------------------------------------------------------- | ------------- | ------------------ |
| About the Association | One  | about.view, about.edit                                                        | Yes           | —                  |
| Association members   | Many | members.view, members.create, members.edit, members.hide, members.delete      | Yes           | —                  |
| Coaches               | Many | coaches.view, coaches.create, coaches.edit, coaches.hide, coaches.delete      | Yes           | —                  |
| Registered athletes   | Many | athletes.view, athletes.create, athletes.edit, athletes.hide, athletes.delete | Yes           | —                  |

### Dojos

| Page or section      | Type | Permissions                                                                   | Assoc. admin? | Why (only if "No") |
| -------------------- | ---- | ----------------------------------------------------------------------------- | ------------- | ------------------ |
| Training centres     | Many | dojos.view, dojos.create, dojos.edit, dojos.hide, dojos.delete                | Yes           | —                  |
| Training sessions    | Many | sessions.view, sessions.create, sessions.edit, sessions.hide, sessions.delete | Yes           | —                  |
| Training hub summary | One  | traininghub.view, traininghub.edit                                            | Yes           | —                  |

### Achievements and Recognition

| Page or section              | Type | Permissions                                                                                            | Assoc. admin? | Why (only if "No") |
| ---------------------------- | ---- | ------------------------------------------------------------------------------------------------------ | ------------- | ------------------ |
| Achievement profiles         | Many | achievements.view, achievements.create, achievements.edit, achievements.hide, achievements.delete      | Yes           | —                  |
| Championship medal history   | Many | medals.view, medals.create, medals.edit, medals.hide, medals.delete                                    | Yes           | —                  |
| Championships                | Many | championships.view, championships.create, championships.edit, championships.hide, championships.delete | Yes           | —                  |
| Awards                       | Many | awards.view, awards.create, awards.edit, awards.hide, awards.delete                                    | Yes           | —                  |
| Medal statistics and filters | One  | medalstats.view, medalstats.edit                                                                       | Yes           | —                  |
| Certificates                 | Many | certificates.view, certificates.create, certificates.edit, certificates.hide, certificates.delete      | Yes           | —                  |
| Affiliations                 | Many | affiliations.view, affiliations.create, affiliations.edit, affiliations.hide, affiliations.delete      | Yes           | —                  |
| Recognised sports bodies     | Many | sportsbodies.view, sportsbodies.create, sportsbodies.edit, sportsbodies.hide, sportsbodies.delete      | Yes           | —                  |
| Partners summary             | One  | partners.view, partners.edit                                                                           | Yes           | —                  |
| Sponsors and partners        | Many | sponsors.view, sponsors.create, sponsors.edit, sponsors.hide, sponsors.delete                          | Yes           | —                  |

### News and Events

| Page or section        | Type       | Permissions                                               | Assoc. admin? | Why (only if "No") |
| ---------------------- | ---------- | --------------------------------------------------------- | ------------- | ------------------ |
| News articles          | Many       | news.view, news.create, news.edit, news.hide, news.delete | Yes           | —                  |
| Calendar view settings | ? Settings | calendar.view                                             | Yes           | —                  |

### Gallery

| Page or section | Type | Permissions                                                         | Assoc. admin? | Why (only if "No") |
| --------------- | ---- | ------------------------------------------------------------------- | ------------- | ------------------ |
| Photographs     | Many | photos.view, photos.create, photos.edit, photos.hide, photos.delete | Yes           | —                  |
| Videos          | Many | videos.view, videos.create, videos.edit, videos.hide, videos.delete | Yes           | —                  |
| Photo albums    | Many | albums.view, albums.create, albums.edit, albums.hide, albums.delete | Yes           | —                  |

### Contact and FAQs

| Page or section       | Type             | Permissions                                               | Assoc. admin? | Why (only if "No") |
| --------------------- | ---------------- | --------------------------------------------------------- | ------------- | ------------------ |
| Contact details       | One              | contact.view, contact.edit                                | Yes           | —                  |
| Map                   | One              | map.view, map.edit                                        | Yes           | —                  |
| Enquiry form settings | One              | enquiryform.view, enquiryform.edit                        | Yes           | —                  |
| Contact messages      | Sent by visitors | messages.view, messages.delete                            | Yes           | —                  |
| FAQs                  | Many             | faqs.view, faqs.create, faqs.edit, faqs.hide, faqs.delete | Yes           | —                  |

### Community

| Page or section | Type | Permissions                                               | Assoc. admin? | Why (only if "No") |
| --------------- | ---- | --------------------------------------------------------- | ------------- | ------------------ |
| Wushu quiz      | Many | quiz.view, quiz.create, quiz.edit, quiz.hide, quiz.delete | Yes           | —                  |

Only pages and sections in the current website design are listed.

### Should every admin be able to do everything?

No. With four admins (secretary, coach, media volunteer and office helper):

| Example                   | Who gets what                                                                                                                 | Reason                                                                                       |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Deleting a dojo           | Only the secretary gets `dojos.delete`. The coach can edit centres and manage sessions.                                       | Athletes and sessions are linked to a centre, so one wrong delete affects many records.      |
| Changing the members list | The media volunteer gets only view, create and edit for photos and videos, and no members permissions.                        | The list of office bearers is official and should change only when the secretary changes it. |
| Athlete records           | The secretary and office helper can view and edit athletes; only the secretary can delete. The media volunteer has no access. | The records hold dates of birth of children.                                                 |

## 8. Non-Functional Requirements

| Area                        | Requirement                                                                                                                                                                                                                                                                                                                                    |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Privacy of minors           | Public pages must show an athlete's name, category and achievements only. Dates of birth, identity documents, medical notes and contact details of minors must never be visible to visitors and are visible in the admin panel only to roles with `athletes.view`. Publishing a minor's photograph or details needs recorded guardian consent. |
| Authentication and security | Admins sign in with named accounts, with sessions and permissions checked on the server. No shared or visible passcodes. Every association can see only its own data.                                                                                                                                                                          |
| Data storage                | All content, enquiries and uploads are saved on a server and database, not in the visitor's browser. Enquiries are saved and sent to the association.                                                                                                                                                                                          |
| Accuracy of public data     | Athlete, category, discipline and medal information is entered once on the athlete record and reused everywhere. Counts, totals and "today" are calculated, never typed in.                                                                                                                                                                    |
| Usability and accessibility | The main menu works on phones. Body text is at least 14px and labels at least 12px. Every image has alternative text. Colour contrast meets WCAG AA in both themes.                                                                                                                                                                            |
| Content quality             | Demo and placeholder names, phone numbers, certificates, affiliations and results are replaced with verified information before launch.                                                                                                                                                                                                        |
| Maintainability             | Roles and permissions are stored as data; adding a role or a permission needs no change to page code.                                                                                                                                                                                                                                          |

## 9. Open Questions and Assumptions

| #   | Question or assumption                                                                                                                                 | Proposed handling                                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| 1   | Calendar view settings are marked "?" and set to `calendar.view` for the association admin. Is that right now that Events is removed?                  | Decide in the team meeting.                                                            |
| 2   | Events page, Athlete ID cards, online registration, navbar, footer and theme are out of the admin scope. Do the public sections stay as fixed content? | Confirm with the team; the field tables for them were removed from this document.      |
| 3   | The site shows head coach names for dojos, while the Balangir specification excluded instructor names.                                                 | Team decision (?).                                                                     |
| 4   | Affiliation records and the "Verified" badges on sports bodies are sample data.                                                                        | Verify every record and web address before publishing.                                 |
| 5   | Official age bands for categories (Sub-Junior, Junior, Senior) are not confirmed.                                                                      | Confirm with the association; the rule is no longer editable by the association admin. |
| 6   | Photo albums replace section photo strips. Do albums need cover images and dates?                                                                      | Add if wanted.                                                                         |
| 7   | Admin-role examples (deleting a dojo, editing the members list, athlete records) need team agreement.                                                  | Decide together; use the result to define the staff role later.                        |
| 8   | The approved logo and real photographs are not supplied yet.                                                                                           | Association to provide before launch.                                                  |
