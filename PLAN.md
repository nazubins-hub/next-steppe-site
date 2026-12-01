# Next Steppe site — Plan
_Last audited: 2026-11-30 by weekly-project-audit_

## Snapshot
The public website for Next Steppe (xeriscape design, Vail Valley, Colorado): an Astro 4 static site with a
plant browser, species pages, a blog, services, projects and community pages, plus a private `/studio/` tool
behind Cloudflare Access. It is live and healthy: 67 tests pass, the tree is clean and pushed, and the plant
data reproduces exactly from the database. The newest work (2026-11-30) put a mature-form silhouette on
every species page and browser card. What matters now is tidying: the README describes gaps that are closed.

## How to run
```bash
cd ~/Documents/NextSteppe/site
npm install
npm run dev          # http://localhost:4321, Astro only: /api/* and /studio/api/* 404 here
npm run dev:worker   # http://localhost:8788, builds and runs the real Worker runtime, CSP included
npm test             # node --test, 67 tests
npm run build        # check:plants + island build + tests, then astro build and header/studio checks
PLANT_DB_PATH=~/Documents/NextSteppe/plant-system npm run check:plants   # data matches source and gate
PLANT_DB_PATH=~/Documents/NextSteppe/plant-system npm run sync:plants    # re-derive data and silhouettes
```
**At audit: `npm test` passed (67/67) and `check:plants` reported fresh. A full `npm run build` was not run.**
**Pushing `main` deploys to production immediately.** Any other branch builds without deploying.

## Next up (max 5, in order)
1. **Correct the stale README sections.** Why: "Known gaps" says there are no plant images and that
   `astro.config.mjs` still points at example.com; the site ships 106 images and the config already names the
   real domain. "Content" says the portfolio has no routes, but `/projects` is live with two entries. The
   intro says 100 species and 41 estimates; the data has 115 species. | Files: `README.md` ("The plant
   database", "Content", "Known gaps") | Done when: every count in the README matches
   `data/plants.public.json` and `data/images.public.json`, and Content describes `src/pages/projects/` and
   `src/content/portfolio/`.
2. **Re-sync after the database's next data change.** Why: the site was last synced at plant-system
   `d98deea`; later commits there changed drawing code and docs only, so nothing is owed today. | Files:
   `data/plants.public.json`, `data/images.public.json`, `data/silhouettes/`, `public/silhouettes/` (all
   derived) | Done when: `check:plants` reports fresh after the sync and `npm test` passes. Run `build.py`
   in plant-system first, and only sync from a clean main checkout of it.
3. **Clear numbered duplicates from `dist/` once approved.** Why: 226 entries named like `<slug> 2` and
   `<slug> 3` sit in the ignored build output. They are not deployed (Cloudflare builds from GitHub) but
   they confuse local `dev:worker` runs. | Files: `dist/` | Done when: `find dist -name '* [0-9]'` is empty
   after a fresh `npm run build`. Needs Nicholas's go-ahead; see Open decisions.

## Open decisions
- **Delete `dist/` and rebuild?** Options: remove the whole ignored folder and run `npm run build`, or
  compare and remove only the numbered copies. Recommendation: remove the folder; it is regenerated.
- **Delete merged branches?** Ten local and four remote branches are fully merged into `main` and older
  than 30 days except `marketing-pages` (2026-11-05). Recommendation: delete all of the merged ones.
  Local: `analysis-radius-15m`, `map-tile-grid-and-house-envelope`, `map-tile-salvage-slow-renders`,
  `next-steppe-launch`, `studio`, `sync/high-elevation-palettes`, `sync/plant-db-2026-10-06`,
  `wheel-one-gesture-one-level`, `xeriscape-header-seo`, `marketing-pages`. Remote: `origin/studio`,
  `origin/map-tile-grid-and-house-envelope`, `origin/sync/high-elevation-palettes`,
  `origin/sync/plant-db-2026-10-06`.
- **Two unmerged remote branches that are not this project.** `origin/claude/bose-soundbar-control-app-cjpjg0`
  (2026-07-15, a soundbar remote app) and `origin/cloudflare/workers-autoconfig` (2026-07-11, superseded by
  `wrangler.jsonc`). This repo is public. Recommendation: delete both from the remote; save the soundbar
  commit elsewhere first if it is wanted.
- **Does this repo want a longer `CLAUDE.md`?** The audit created one holding only the pointer to this
  file. The rules a session most needs are in "Architecture & conventions" below and in `README.md`.

## Known issues
- `README.md` "Known gaps", "Content" and the species counts are out of date (Next up 1).
- `dist/` holds 226 numbered duplicate files and folders (Next up 3).
- Formspree's free tier rejects contact-form submissions over its monthly cap (`src/pages/contact.astro`).
- `@astrojs/react` is pinned to v3 with React 18 because the site is on Astro 4. Upgrading the integration
  alone breaks `astro dev` on `/plants`.
- A 200 from the Esri tile route proves a key is set, not that it is valid; licence renewal is the only
  guard.

## Architecture & conventions
- **Cloudflare Worker with static assets, not Pages.** `wrangler.jsonc` is the deploy config and its `name`
  must stay `dry-gulch-site`. Server code lives in `worker/`. Never add a `functions/` directory.
- **This repo is public.** The raw database never lands here: `data/plants.json` is gitignored and
  `src/lib/publish-gate.js` decides what is published. Estimated fire ratings and unverified cultural notes
  are withheld.
- **Derived files are never hand-edited:** `data/plants.public.json`, `data/images.public.json`,
  `data/silhouettes/`, `public/silhouettes/`, `src/components/XericPlantDB.template.jsx`. Change the
  database or the gate, then `npm run sync:plants`. Tests fail on a hand edit.
- **No `public/robots.txt`.** Cloudflare serves a generated one; adding a file would replace its policy.
- **The studio** (`src/studio/`, `src/pages/studio/`, `worker/access.js`) is private. Cloudflare Access
  guards the page and the Worker re-verifies the token on `/studio/api/*`. Locally it needs
  `STUDIO_DEV_BYPASS=1` in `.dev.vars`. Never run `wrangler secret bulk .dev.vars`.
- `src/studio/engine/` mirrors blocks of plant-system's `ui/template.jsx`, fenced with `@mirror` markers.
- Secrets live in `.dev.vars` (ignored) and Worker secrets. Do not read them into chat or commit them.
- Portfolio entries name a street and town only, never a house number or a client.
- `SECURITY.md` explains the CSP and headers; `docs/cloudflare-access.md` is the Access setup.

## Recent changes (last 4 weeks)
- 2026-11-30: A mature-form silhouette on every species page and every plant browser card;
  `sync:plants` now ends by redrawing them; `test/silhouettes.test.mjs` guards them; README documents them.
- 2026-11-05: Services, Projects and Community pages added (`marketing-pages`, merged).
- 2026-10: Studio merged (the map's full toolkit behind Cloudflare Access); database synced at d1dcedb.
- 2026-09: 5 commits. Esri aerial went live; studio groundwork.
- 2026-08: 27 commits. Launch, the address lookup and pin map, high-elevation palettes.

## Parked
- None recorded.

## Audit log
- 2026-11-30: first audit. 0 items closed, 0 moved, 0 archived, build ✅ (tests and check:plants; full build not run)
