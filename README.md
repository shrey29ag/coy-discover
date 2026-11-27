# Coy · Discover tab

A swipe-based **Discover** tab for Coy, built as a standalone mobile-first app.
It has a tab bar with a blank **Home** tab (standing in for Coy's existing app) and the
**Discover** tab, where you swipe through profiles, get matches and see your matches list.

Built with **Next.js 15 (App Router) + TypeScript**, **Next.js route handlers** for the backend,
a **JSON file** for storage and **Framer Motion** for the card gestures. Tests use **Vitest**.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000  → open the Discover tab
npm test             # 28 tests: matching logic, privacy rules, storage, HTTP API
npm run build && npm start   # production build
npm run reset-db     # wipe all swipes and matches
```

Node 18.18+ (tested on Node 22). No env vars or external services needed.
There is also a **Reset demo** button on the "all caught up" screen.

## What it does

| Requirement | How it's done |
| --- | --- |
| 30+ seeded profiles | 32 profiles in `data/profiles.ts` (name, age, photo, bio, city/college, interests). Photos are placeholder portraits; if one fails to load, a coloured initial is shown instead. |
| Some profiles already liked the user | 11 of them, listed in `data/inbound-likes.ts` (server-only). |
| One card at a time, swipe right/left | Drag on touch or mouse; ✕ / ♥ buttons; ← → keys on desktop. |
| Smooth animation and clear feedback | Card tilts while dragging, **LIKE / NOPE** stamps fade in, the card flies off, the next card scales up, and a small toast confirms the action. |
| Swiped profiles never come back | The server filters them out of `/feed`, and a repeat swipe is refused with `409`. |
| Empty state | "You're all caught up" screen with a link to matches. |
| Match only when both liked | `POST /swipe` checks the other side's like on the server and returns the match. |
| "It's a match!" screen | Full-screen overlay with both photos. |
| Matches view | "Matches" toggle in the Discover header, newest first. |
| Persist across reloads | Swipes and matches are saved to `data/db.json`. |

## API

The routes live in `app/api/*`. `next.config.mjs` maps the paths the brief asks for onto them,
so both `/feed` and `/api/feed` work.

| Method & path | Body | Response |
| --- | --- | --- |
| `GET /feed` | – | `{ profiles: PublicProfile[] }`: profiles not swiped on yet |
| `POST /swipe` | `{ "profileId": "p02", "direction": "like" \| "pass" }` | `{ matched: false }` or `{ matched: true, match: { profile, matchedAt } }` |
| `GET /matches` | – | `{ matches: { profile, matchedAt }[] }`, newest first |
| `POST /api/reset` | – | `{ ok: true }` (demo helper) |

Errors: `400` bad body, `404` unknown profile, `409` already swiped. All responses are `Cache-Control: no-store`.

```bash
curl localhost:3000/feed
curl -X POST localhost:3000/swipe -H 'content-type: application/json' -d '{"profileId":"p02","direction":"like"}'
curl localhost:3000/matches
```

## Privacy: never reveal a like unless it's mutual

This is Coy's core promise, so it shaped the design more than anything else:

- **Likes on the user are kept apart from profiles.** `data/inbound-likes.ts` is imported only by
  server code (`lib/server.ts` uses `server-only`), so it can never end up in the browser bundle.
- **The feed only returns public fields.** `toPublic()` copies an explicit list of fields, so a
  private field added to a profile later can't leak by accident. A test checks the exact keys.
- **Feed order doesn't hint at likes.** Order is a fixed hash of the profile id. If people who liked
  you were shown first (a common shortcut to boost matches), the order itself would leak who liked you.
  Tests check the order is identical with and without inbound likes.
- **Same answer for a pass, whoever it is.** A pass, or a like that isn't returned, always gets
  `{ matched: false }`. There's no "liked you" flag, counter or different status code.
- **A pass can't be undone into a match.** Once you swipe, a second swipe on that profile is
  refused, so you can't pass, then re-like everyone to find out who liked you.
- **The database file never stores inbound likes**, only your own swipes and your matches.

## Project layout

```
app/
  page.tsx              Home tab (blank placeholder)
  discover/page.tsx     Discover tab
  api/{feed,swipe,matches,reset}/route.ts
components/             DiscoverView, SwipeCard, MatchModal, MatchesList, TabBar, Avatar, api client
lib/
  discover.ts           Core logic: feed, swipe, matching, validation (no HTTP, easy to test)
  store.ts              JSON file store (atomic writes, serialized updates) + in-memory store for tests
  server.ts             Wires the real store and seed data into the route handlers
data/                   Seed profiles, server-only inbound likes, db.json (created at runtime, git-ignored)
tests/                  Vitest: logic, privacy, storage, HTTP routes
```

## Design choices and trade-offs

- **Core logic is separate from HTTP.** `lib/discover.ts` takes its store and data as arguments, so
  tests run against an in-memory store and route handlers stay thin.
- **JSON file over SQLite.** No native build step, so `npm install` just works. Writes go to a temp
  file and are renamed into place, so a crash mid-write can't corrupt the data. Updates run one at a
  time, so two fast swipes can't overwrite each other. A corrupt file throws instead of being
  silently reset.
- **Optimistic UI.** The card leaves instantly and the request runs in the background. If it fails,
  the card comes back and a toast says so. A `409` (e.g. a double tap) is treated as already done.
- **Single user.** As the brief allows, there's no auth; everything is for one logged-in user.

### What I'd do next in a real product

- Store swipes in a real database keyed by user id, with a unique index on (user, profile).
- Rate-limit swipes, to stop people from mass-liking just to find out who liked them.
- Unmatch and report/block, and photo moderation.
- Hosting note: on serverless hosts like Vercel the file system is temporary, so this app writes to
  `/tmp` there and data may reset between cold starts. For a real deploy, swap `createFileStore` for
  a hosted database behind the same `Store` interface.
