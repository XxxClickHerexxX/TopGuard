# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Four audiences read the public website (confirmed by the owner, 2026-12-04):

- **Families** (primary today): parents with iPhones, mainly in Azerbaijan (site in English, Azerbaijani and Russian), deciding whether to ask for an invite to the family test.
- **Investors**: judging whether the product is real, well made and has a path beyond families.
- **Schools and universities**: the next market; they want to know what is planned and how to get in early.
- **Future industries / workplaces**: later market; they leave contact details.

## Product Purpose

TopGuard lets parents pause distracting apps on the family's iPhones for dinner, homework, bedtime, a car trip or "family time", using Apple's Screen Time. Calls and Emergency SOS always work, children can ask for more time with a reason, and apps open again on time. The website's job is to explain this credibly and collect contact requests (family test invites, school/workplace interest) through the Book a meeting form.

## Positioning

Built on Apple Screen Time, one app for every role (parents, children, other adults), family-first with schools then workplaces on the same system. Openness over spying: kids ask, parents decide; locks have a visible end; nobody is ever cut off from calls or SOS.

## Operating Context

- Family app is in testing on iPhone through TestFlight. Not on the App Store; no price.
- Schools and workplaces are "later"; the school admin panel exists behind Log in for pilot staff.
- The website shares a codebase with the admin panel (React + Vite in `admin/`), routes in `src/App.tsx`.

## Capabilities and Constraints

Real, shipped family features (checked against the app up to migration 043): family time (locks phones near the parent), lock now for one person, rules (Dinner, Bedtime, Homework) with days/times/people, places 50 m–2 km, groups and car trips, holiday mode, ask-for-time requests with reasons and an Inbox, family map with phone model and iOS version, family chat (photos, voice notes, polls, reactions, replies, seen ticks, pins, search, report/block), notices marked Urgent, Lock Screen and Dynamic Island countdown, join code with exact-phone confirmation, notification if the app is removed or a phone goes quiet for a day, Personal mode (timer, schedule, NFC, QR, breaks, emergency unlocks, website blocking).

Not to claim: App Store availability, any price, Face ID app lock, preventing app deletion, numbers of users or customers.

## Brand Commitments

- Name: TopGuard. Existing logo component (`src/components/Logo`).
- Website look (owner, 2026-12-04, standing preference after rejecting "Metro Lines" and "Real Life, Photographed"): an Apple product page in craft and structure (Apple iPhone pages are the quality bar: big centred statements, large realistic iPhones, scroll-driven product story, highlight gallery, bento of features, comparison of options) that MATCHES THE APP: Meadow green, the app's tone colours, Plus Jakarta Sans + Nunito (tokens in `src/site/fk-theme.css`). Reason given: the earlier designs were "not premium enough". No borrowed metaphors (subway maps) and no stock photography.
- Audiences get equal lanes with their own pages: `/families`, `/school-university`, `/industrial`, `/investors`. School features are shown in full but labelled "next, after the family launch".
- Owner feedback 2026-12-04: the previous website felt "too toyish and simple"; it should look more polished and professional.
- Light and dark mode, shared switch with the admin panel.
- Plain, honest copy; say what is ready and what is later.

## Evidence on Hand

- In-page phone pictures drawn in code from the real app screens (`src/site/mocks.tsx`), with an example family (Məmmədov family: Nərmin, Aysel, Murad, Leyla; owner 2026-12-05: never use "Aliyev", use a generic common surname), labelled as example data in the footer.
- No testimonials, press, customer logos, user counts or metrics exist. Do not invent them.
- Facts the website states, from the owner's project notes (Obsidian, updated 2026-12-04): work started 2026-11-08; Apple Developer Program and Family Controls distribution permission are in place and TestFlight uploads run (newest build 202612032334); the Supabase backend is live with every migration up to 043 and family push notifications live since 2026-12-02; the Android port was written 2026-11-24 and has never been compiled; school features and the web admin panel are built and paused (family first since 2026-12-02).
- Privacy and Terms are drafts dated 10 November 2026; their text stays word for word.

## Product Principles

1. Honest about status: testing now, schools next, workplaces later.
2. Calm, never punitive: pauses with a clear end; calls and SOS always work.
3. Open, not spying: kids ask, parents decide, only the family sees the map.
4. One system for every role and audience.

## Accessibility & Inclusion

Three languages (EN, AZ, RU; Russian needs Cyrillic fallback to Nunito). Respect reduced motion; keyboard and screen-reader friendly forms and menus.
