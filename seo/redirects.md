# 301 Redirect Map — Souvenir Handicraft Shop

Implemented in `frontend/vercel.json` (Vercel) and React Router fallbacks.

| Old URL | New URL | Type | Notes |
|---------|---------|------|-------|
| `/products` | `/shop` | 301 | Legacy catalog path |
| `/products/*` | `/shop` | 301 | Any nested legacy path |
| `/product/:slug` | `/shop/:slug` | 301 | Legacy PDP URL |
| `/category/:slug` | `/shop?category=:slug` | 301 | Category shortcut → filtered shop |
| `/home` | `/` | 301 | Duplicate home route |

## Client-side redirects (React Router)

| Route | Behavior |
|-------|----------|
| `/category/:slug` | `<Navigate>` to `/shop?category=:slug` |
| `/products` | `LegacyShopRedirect` preserves query string |
| `/product/:slug` | `LegacyProductRedirect` → `/shop/:slug` |

## Recommended future redirects

Add server 301s when these slugs are confirmed in analytics:

| Old URL (example) | New URL | Reason |
|-------------------|---------|--------|
| `/shop?cat=*` | `/shop?category=*` | Legacy query param (client normalizes) |
| Inactive demo categories `electronics`, `fashion`, `home`, `beauty`, `sports` | Nearest active category | Deactivated in `homeCategoriesSeed.js` |

## Soft 404 mitigation

- Custom UI: `frontend/src/pages/NotFound.js` with `noindex`
- Logging: `POST /api/seo/not-found` records broken paths server-side

## HTTP 404 note (SPA)

Create React App on static hosts returns `200` for unknown paths when all routes rewrite to `index.html`. True HTTP 404 requires edge middleware or host-specific `404.html` routing. Documented in `seo/audit-report.md`.
