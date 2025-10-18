# Steve Vinyl (Local‑first Discogs Client)

Local-first, privacy-preserving UI to browse your Discogs **collection** and **wantlist**, log **plays**, and add **ratings/notes/tempo/key**. 100% client-side (React + Vite + Dexie).

> Goal: ship a useful MVP today; keep architecture ready to grow into a personal local cache and optional offline mirror (for your own use).

---

## Stack

- **React + Vite + TypeScript** — fast SPA.
- **Dexie (IndexedDB)** — durable local database.
- **dexie-react-hooks** — reactive queries in UI.
- **Web Crypto (AES‑GCM)** — encrypt the Discogs user token in-browser with your passphrase.
- **No server required** — calls Discogs API directly with your user token.

## Features (MVP)

- Token gate (username + token + passphrase) stored **only** in your browser.
- One-click **hydrate**: pull your collection folders and wantlist (paginated) and store compact release records locally.
- Browse **Collection**, **Wantlist**, and **Rated**.
- **Played now** (logs a play with timestamp).
- **Star rating (1–5)** per release; room to extend with tempo/key/notes/tags.
- **Reset DB** button to wipe local data.
- Clean, vanilla CSS; you can add Tailwind/shadcn later.

## Setup

1. Ensure Node 20+ is installed.
2. Download this repo, then install deps:

```bash
npm install
npm run dev
```

3. Generate a Discogs **User Token** (Discogs → Settings → Developers → Generate token). Use it inside the app with your passphrase.

> The token is encrypted at rest using your passphrase and stored in `localStorage`. The passphrase is kept in `sessionStorage` for the browser session.

## Workspace layout

```
steve-vinyl/
  src/
    App.tsx                 # tabs, views, routing-lite
    actions.ts              # logPlay, rateRelease
    db.ts                   # Dexie schema
    discogs.ts              # minimal API client + rate headers
    crypto.ts               # passphrase-based AES-GCM helpers
    components/
      ReleaseCard.tsx       # card with 'Played now' + stars
      TokenGate.tsx         # username/token/passphrase form
      SyncPanel.tsx         # hydrates collection + wantlist
  index.html
  package.json
  tsconfig*.json
  vite.config.ts
  README.md
```

## Git: initialize and push

```bash
# from the project root
git init
git add -A
git commit -m "feat: local-first Discogs MVP (collection, wantlist, plays, ratings)"
git branch -M main
git remote add origin git@github.com:dismalnow/steve-vinyl.git
git push -u origin main
```

> Replace the remote URL if you prefer `https` over `ssh`.

## Using it

1. Start the dev server: `npm run dev`.
2. In the UI, enter:
   - **Discogs username**
   - **Discogs user token**
   - **Passphrase** (used to encrypt the token locally)
3. Click **Save & Continue** → the sync begins (throttled ~1.2 s per request to stay well below 60/min).
4. After hydration completes, browse tabs and use **Played now** and **★ ratings**.

## Notes on Discogs API & Rate Limits

- Auth: set the `Authorization: Discogs token=YOUR_TOKEN` header.
- Rate limits: typical authenticated limit is ~60/min. This app waits ~1200 ms between paged calls to avoid throttling.
- Pagination: collection folder releases and wantlist are paginated; SyncPanel loops until all pages fetched.

## Extend this MVP

- **Tempo / Key**:
  - Add fields in `UserMeta` (already present) and surface inputs in `ReleaseCard`.
  - Import **Traktor** (`collection.nml`) or **Ableton** session history; map via `artist/title` or your own Discogs ID tags.
- **Session timeline**: add a “Start session” button and group plays by session id/time window.
- **Filters**: year, folder, rating range, styles/genres, BPM/key.
- **Export/Backup**: dump Dexie tables to encrypted JSON for personal backups.
- **PWA**: add a service-worker for full offline install.
- **Local proxy**: later, create a Node/Fastify proxy for scheduled sync and de-duplication (still local-only).

## Security

- Token is encrypted with AES‑GCM using a key derived from your passphrase via PBKDF2 (100k iterations; tune as desired).
- The passphrase only lives in `sessionStorage`. Reload clears it; you’ll be prompted to re-enter (by using the Token screen’s controls or reloading and re-authing).

## License

Personal use. Verify Discogs ToS/API ToU for redistribution constraints before sharing any cached data.

---

### Quick Troubleshooting

- **401 Unauthorized**: wrong token or passphrase; re-enter at the token screen (clear `localStorage` or hit **Reset DB**).
- **429 Too Many Requests**: slow down the throttle in `SyncPanel` (increase `setTimeout` values).
- **Empty lists after sync**: confirm your username and that your collection/wantlist aren’t private (or adjust privacy in Discogs).

Happy crate digging.
