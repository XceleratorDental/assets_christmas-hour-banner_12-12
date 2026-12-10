# XD Christmas hours banners

Self-timed Christmas opening hours banner for XD client sites. Replaces Hello Bar.

Wording and dates come from the team's wording sheet (link in the Asana task). Use the wording exactly as written.

## Layout

| Path | What |
|---|---|
| `src/banner.js` | Shared logic. Fix bugs here only. |
| `clients/<slug>/config.json` | One client's wording, dates, colours, nav selector |
| `build.mjs` | `node build.mjs` writes `docs/` |
| `docs/<slug>/banner.js` | What the client site loads. Generated, but committed. |

## Hosting

No setup needed. Sites load the files straight from this public repo through jsDelivr (`@main`, folder `docs/`).

jsDelivr caches branch files for up to 12 hours, and a visitor's browser can keep a copy for up to 7 days. So get wording right before installing. After changing a live banner, open the same URL with `cdn.jsdelivr.net` replaced by `purge.jsdelivr.net`. On and off dates are unaffected by caching, because they are inside the file.

Do not link to `raw.githubusercontent.com`: it serves files as plain text, so browsers will not run them.

## Add a client

1. Copy `clients/freedom-dental/` to `clients/<slug>/` and edit `config.json`.
   - `showFrom` / `hideFrom`: midnight UK time on the sheet dates, e.g. `2027-01-04T00:00:00Z`.
   - `bg` / `color`: from the live site, text contrast at least 4.5:1. Grey `#e9e9e9` / `#222222` if unsure.
   - `navSelector`: the site's fixed header. `""` auto-detects `.w-nav` or `header`.
     If the header is several separately positioned parts (e.g. a top bar plus a main header, or separate desktop and mobile headers), list them all, comma-separated: `".top-bar, .desktop-header, .mobile-header"`. Fixed parts follow the banner; absolute parts move down together.
2. `node build.mjs`, then commit `clients/` and `docs/` on a branch and open a pull request.
3. After merge, add the install line to the site:

```html
<script defer src="https://cdn.jsdelivr.net/gh/XceleratorDental/assets_christmas-hour-banner_12-12@main/docs/<slug>/banner.js"></script>
```

Webflow: paste at the end of Site settings > Custom code > Footer. Do not overwrite existing code. Publishing pushes every unpublished change, so check first and publish to `webflow.io` staging before the live domain.

## Test

- `?xmas=preview` shows the banner whatever the date.
- `?xmas-date=2027-01-05T00:00:00Z` pretends it is that time.

Check desktop and about 375px wide: nav, logo and hero not covered, mobile menu bottom buttons reachable, no new console errors, nothing left behind after `hideFrom`.
