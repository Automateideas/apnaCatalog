# Full Spectrum Audit: ApnaCatalog Launch Readiness

**Date**: 2026-12-02
**Mode**: Repo Health (whole codebase, launch readiness)
**Source**: `main` working tree
**Lenses Run**: 10/10 (Backend lens adapted from Rust/Tauri to Next.js server actions + Postgres)
**Lenses Skipped**: none
**Automated checks**: `tsc --noEmit` passes (0 errors). `eslint src`: 20 problems (7 errors, 13 warnings), all React-hooks rules.

---

## Master Verdict: NEEDS REWORK (short) — about 75% launch-ready

The core is in good shape: every write is scoped to the signed-in user's own shop, prices always come from the
database, orders/reports/reviews are rate limited, uploads are signed for exact type and size, login is Google-only
with verified email, and RLS is on. But there is **one real security hole** (any shop owner can delete any other
shop's photos), **one legal problem** (the site font is a "Personal Use Only" trial font), a **dev tool shipped to
every visitor**, and **production database timeouts happening right now**. All of the blockers are small fixes
(about 1–2 days of work in total). Fix the 7 blockers, then launch.

### Launch readiness score

| Area | Score | Notes |
|------|-------|-------|
| Security | 70% | One critical (photo delete traversal); rest is solid |
| Backend / data | 75% | Good authz; DB timeouts, migrations drift, unbounded analytics table |
| Frontend | 80% | Works; lint errors, dark-mode bug, very large components |
| Legal / compliance | 55% | Trial font, privacy policy behind features, Vercel Hobby is non-commercial |
| Ops / production | 60% | No error monitoring, no tests, no CI, no reproducible migrations |
| Performance | 80% | Shop page is cached well; per-visit DB write, Mapbox call per "Near me" |
| Accessibility | 75% | Icon buttons mostly labelled; tab bar lacks tab semantics |

## Verdict by Lens

| # | Lens | Verdict | Critical | Recommendations |
|---|------|---------|----------|-----------------|
| 1 | Design Engineer | APPROVE WITH CHANGES | 1 (font licence) | 3 |
| 2 | UX Engineer | APPROVE WITH CHANGES | 0 | 4 |
| 3 | Frontend Engineer | APPROVE WITH CHANGES | 1 (dev tool in prod) | 5 |
| 4 | Backend Engineer | NEEDS REWORK | 2 (photo delete traversal, DB timeouts) | 7 |
| 5 | Structural Engineer | APPROVE WITH CHANGES | 0 | 3 |
| 6 | Repo Maintainer | APPROVE WITH CHANGES | 0 | 5 |
| 7 | Production Readiness | NEEDS REWORK | 3 (DB timeouts, privacy policy, Vercel plan) | 5 |
| 8 | DX Engineer | APPROVE WITH CHANGES | 0 | 3 |
| 9 | Performance Engineer | APPROVE WITH CHANGES | 0 | 4 |
| 10 | Accessibility Engineer | APPROVE WITH CHANGES | 0 | 3 |

## All Critical Issues (Must Fix Before Launch)

| # | Issue | Lens(es) | File(s) | Impact | Fix |
|---|-------|----------|---------|--------|-----|
| C1 | **Photo delete path traversal.** `isMediaUrl` rejects `..` in the raw URL, but `mediaPathOf` then runs `decodeURIComponent`, so `%2e%2e` becomes `..`. `attacker-shop/../victim-shop/logo/x.jpg` passes the shop-folder prefix check and `SAFE_KEY_RE`, and the URL parser resolves it to the victim's file. Reproduced. | Backend, Security | [media-url.ts:8-17](../src/lib/media-url.ts#L8-L17), [media.ts:51-58](../src/lib/media.ts#L51-L58), [r2.ts:54-58](../src/lib/r2.ts#L54-L58), reachable via `discardPhotos` / `saveItem` / `updateShop` | Any signed-in shop owner can delete any shop's photos (all photo URLs are public on shop pages). With more `../` it can reach other buckets in the same R2 account. | In `mediaPathOf`, after decoding, return `null` if any segment is `""`, `"."` or `".."`. Also make `sanitizeKey` reject `..`. |
| C2 | **Site font is a trial font, "Personal Use Only".** `src/fonts/Befonts-License.txt` says personal use only; the whole site uses `RoobertTRIALVF`. 36 trial font files (6.9 MB) are committed. | Design, Prod | [layout.tsx:10-14](../src/app/layout.tsx#L10-L14), `src/fonts/` | Licence violation on a commercial product; legal risk. | Switch to a free font via `next/font/google` (Inter, Geist, Manrope, Plus Jakarta Sans) or buy a Roobert licence. Delete the trial files. |
| C3 | **Agentation dev tool runs on the live site.** `<Agentation endpoint="http://localhost:4747" />` renders for every visitor, and its JS ships in the production bundle. Stray `cz-shortcut-listen="true"` (a browser-extension attribute) is also hard-coded on `<body>`. | Frontend, Prod | [layout.tsx:48-52](../src/app/layout.tsx#L48-L52) | Extra JS for every customer, requests to localhost from visitors' phones, a debug overlay in production. | Render only when `process.env.NODE_ENV === "development"` (dynamic import). Remove `cz-shortcut-listen`. |
| C4 | **Production DB statement timeouts.** Supabase log shows `57014 canceling statement due to statement timeout` on `SELECT ... FROM shops WHERE slug=$1 LIMIT 1`, which is an indexed lookup that should take ~1 ms. | Backend, Prod, Perf | [db/index.ts](../src/db/index.ts), Supabase | Shop pages fail to load. | Before launch: check `pg_stat_activity` for `idle in transaction` / lock waits, confirm `DATABASE_URL` is the **transaction pooler (port 6543)**, check pooler client limits vs `DB_POOL_MAX=5` × Vercel instances, and check whether the free plan is being throttled. Consider Supabase Pro at launch. |
| C5 | **Privacy policy is behind the product.** Orders now store the customer's mobile number and show it on the public `/o/<id>` page; page views (path + referrer) are recorded. The policy does not mention either. | Prod, UX | [privacy/page.tsx](../src/app/privacy/page.tsx), [o/[id]/page.tsx:66-71](../src/app/o/%5Bid%5D/page.tsx#L66-L71) | DPDP Act 2023 requires notice of what is collected. | Add an "Orders" section (name, phone, note, who sees it, how long kept) and an "Analytics" line. Also set `GRIEVANCE_OFFICER_NAME` / `GRIEVANCE_EMAIL` in Vercel (TODO.md). |
| C6 | **Vercel Hobby plan is non-commercial only.** TODO.md already notes it. Charging shops on Hobby breaks Vercel's terms. | Prod | `vercel.json`, TODO.md | Account can be suspended. | Move to Vercel Pro before the first paid plan (or before launch). |
| C7 | **Lockfile mess blocked the last deploy.** `agentation` was added with npm, so only `package-lock.json` changed and Vercel (pnpm) failed. The fixed `pnpm-lock.yaml` is not committed yet. `pnpm` itself is listed as a runtime dependency. | Repo | `package.json`, `pnpm-lock.yaml`, `package-lock.json` | Deploys fail; heavier install. | Commit `pnpm-lock.yaml`, delete `package-lock.json`, remove `"pnpm"` from dependencies, add `"packageManager": "pnpm@10.x"` to package.json. |

## Cross-Cutting Concerns

| Concern | Flagged By | Root Cause | Unified Fix |
|---------|-----------|------------|-------------|
| Public endpoints that write or spend money without limits | Backend, Perf, Prod | `recordPageView` (no validation, no limit), `nearbyShops` (Mapbox call per request), `signPhotoUpload` (unlimited uploads for any Google account) | One small rate-limit helper (IP / user hash + count in the DB, like `createOrder` already does) used by all three; cache reverse-geocode by rounded coordinates. |
| Schema changes bypass migrations | Repo, Prod, DX | Only `0017–0019.sql` exist, recent columns were added with `drizzle-kit push`, plus a hand-written `scripts/fix-missing-columns.ts` | Generate one baseline migration from the live schema, then only `db:generate` + `db:migrate` from now on. |
| Things built for dev leaking into prod | Frontend, Prod, Repo | Agentation in layout, `cz-shortcut-listen`, `.agents/` (2,000+ files) committed, docs describing an old setup | Dev-only gating + repo cleanup pass. |
| No safety net | Prod, DX, Repo | No tests, no CI, no error monitoring | Add Sentry (or Vercel logs alerts), a GitHub Action running `typecheck` + `lint` + `build`, and a few tests on money/auth paths. |

## All Recommendations

| # | Recommendation | Lens | File(s) | Fix |
|---|---------------|------|---------|-----|
| R1 | `recordPageView` accepts any `shopId`/`path`/`referrer`, unauthenticated, unbounded size; `page_views` grows forever | Backend, Perf | [actions/analytics.ts](../src/app/actions/analytics.ts) | Validate uuid, cap `path` 200 / `referrer` 300 chars, keep only the referrer host, rate limit per IP, delete rows older than 90 days (Vercel cron / Supabase pg_cron). |
| R2 | Analytics daily chart sorted as text (`'Mon DD'`), so "Dec 01" comes before "Nov 30"; days counted in UTC, not IST | Backend, UX | [lib/analytics.ts:43-50](../src/lib/analytics.ts#L43-L50) | Group by `date_trunc('day', created_at AT TIME ZONE 'Asia/Kolkata')`, order by that, format in JS. |
| R3 | `nearbyShops` calls Mapbox on every request, no auth | Perf, Backend | [actions/nearby.ts](../src/app/actions/nearby.ts) | Cache reverse-geocode on coordinates rounded to 3 decimals; add IP rate limit; add URL restriction on the Mapbox token (TODO.md). |
| R4 | `signPhotoUpload`: any Google account (no shop needed) can sign unlimited 2 MB uploads | Backend, Security | [actions/media.ts:34-54](../src/app/actions/media.ts#L34-L54) | Limit e.g. 60 signs/hour per user; R2 lifecycle rule to delete `new/*` objects older than 7 days. |
| R5 | Push subscription endpoint can be any URL; server later POSTs to it (SSRF) | Security | [actions/push.ts:11-14](../src/app/actions/push.ts#L11-L14) | Allow only known push hosts: `fcm.googleapis.com`, `*.push.services.mozilla.com`, `*.notify.windows.com`, `web.push.apple.com`. |
| R6 | Better Auth rate limit uses in-memory storage, which does nothing across serverless instances | Security | [better-auth.ts:34-42](../src/lib/better-auth.ts#L34-L42) | Set `rateLimit.storage: "database"` (adds a table) or a Redis secondary storage. |
| R7 | No Content-Security-Policy | Security | [next.config.ts](../next.config.ts) | Add CSP at least `object-src 'none'; base-uri 'self'; frame-ancestors 'none'; img-src 'self' <media host> data: blob:`. HSTS comes from Vercel on custom domains. |
| R8 | Missing input caps: `updateOrderNote` (no max), `businessHours` strings (no max), social links (any text, used as `href`) | Backend | [actions/orders.ts:217](../src/app/actions/orders.ts#L217), [actions/shop.ts:178-189](../src/app/actions/shop.ts#L178-L189) | `.max(500)` on note; `.max(10)` on hours strings; social links: `https://` only + host check (instagram.com, facebook.com, youtube.com). React 19 blocks `javascript:` but phishing links are still possible. |
| R9 | Public order page shows customer's phone to anyone with the link | Security, UX | [o/[id]/page.tsx](../src/app/o/%5Bid%5D/page.tsx) | Show phone only when the viewer is the shop owner (or mask: `98xxxxxx10`). |
| R10 | Dark mode choice saved to `localStorage` but never read back (startup script was removed) | Frontend, UX | [lib/dark-mode.ts](../src/lib/dark-mode.ts) | Store it in a cookie and set `class="dark"` on `<html>` on the server (no flash, no script). |
| R11 | ESLint: 7 errors / 13 warnings (refs read during render in `ItemCarousel`, setState in effect in `ShopPageTabs`, etc.) | Frontend | [ItemCarousel.tsx:42-44](../src/components/catalog/ItemCarousel.tsx#L42-L44), [ShopPageTabs.tsx:58-61](../src/components/catalog/ShopPageTabs.tsx#L58-L61) | Create Autoplay plugin with `useState(() => Autoplay(...))`; read `?tab=` from `searchParams` on the server and pass `initialTab`. |
| R12 | Migrations not reproducible | Repo, Prod | `drizzle/` | Baseline migration (see cross-cutting). |
| R13 | No error monitoring / tests / CI | Prod, DX | — | Sentry + GitHub Action (`pnpm typecheck && pnpm lint && pnpm build`). |
| R14 | README describes old Supabase Auth setup; `.env.example` referenced but missing | DX | README.md | Rewrite setup for Better Auth + R2 + Resend + Mapbox; add `.env.example` with every variable name. |
| R15 | `.agents/` folder (≈2,000 files of skill assets) committed | Repo | `.agents/` | Move out of the repo or add to `.gitignore`. |
| R16 | Very large files: `Catalog.tsx` 1,436 lines, `themes.ts` 1,418, `ItemsManager.tsx` 940 | Structural | as listed | Split cart, filters, item grid and cart sheet into their own files when next touched. |
| R17 | Shop tab bar: no `role="tablist"` / `aria-selected`; Wishlist and Cart buttons both just open Catalog | A11y, UX | [ShopPageTabs.tsx](../src/components/catalog/ShopPageTabs.tsx) | Add tab roles; make Cart open the cart sheet and Wishlist filter favourites. |
| R18 | Production log line per login (`[auth] session created user=...`) | Prod | [better-auth.ts:72-74](../src/lib/better-auth.ts#L72-L74) | Fine to keep for now; remove once monitoring exists. |

---

# Lens Reports

---

## 1. Design Engineer

**Verdict**: APPROVE WITH CHANGES

**Files reviewed**: `src/app/layout.tsx`, `src/app/globals.css`, `src/lib/themes.ts`, `src/lib/theme-style.ts`, `src/components/catalog/ShopHeader.tsx`, `ShopPageTabs.tsx`, `src/app/dashboard/theme/*`.

**Critical**
- **C2 — trial font, personal-use licence.** The brand typeface is not licensed for a business. Replace before launch.

**Recommendations**
- Theme system is strong: tokens (`--p`, `--t-bg`, `--t-text`, ...) drive every shop theme, custom accents are validated as hex before they reach CSS. Keep it.
- Content width now follows the navbar everywhere (`max-w-screen-2xl px-4 sm:px-6`); keep this one value as a shared constant so it does not drift again.
- Decorative background layers (noise, grid) still exist in `ShopHeader` hero; remove if the "no grid backgrounds" direction applies to live shop pages too, not only the theme previews.

**Visual state coverage**
| State | Shop page | Dashboard | Notes |
|-------|-----------|-----------|-------|
| Loading | yes (`loading.tsx`) | yes | |
| Empty | yes (no reviews, no orders) | yes | |
| Error | partial | toasts | No `error.tsx` boundaries — a DB timeout shows the raw Next error page |
| Dark | toggle only | toggle only | Not persisted (R10) |

Add `src/app/error.tsx` and `src/app/[slug]/error.tsx` with a friendly "Please try again" + retry button.

---

## 2. UX Engineer

**Verdict**: APPROVE WITH CHANGES

**User journey map**
1. Customer opens `/<shop>` → Home tab → Catalog → add to cart → name / 10-digit phone / note → WhatsApp opens with the order and `/o/<id>` link. Works; prices server-checked.
2. Shopkeeper: Google login → onboarding → items → theme → share QR. Works.
3. Shopkeeper orders: filter by status, change status, add note. Works.
4. Reviews: only via secret link; one per phone; editable from same device. Works.

**Recommendations**
- Add error boundaries (see Design) so a DB hiccup shows a retry screen, not a crash.
- Cart/Wishlist icons in the shop navbar both just switch to Catalog (R17).
- Analytics chart order is wrong across months (R2).
- Public order page shows the customer's phone (R9); customers may not expect that.

**Interaction consistency**: optimistic updates on order status with rollback; save-on-blur for order notes; consistent toasts via `sonner`. Good.

---

## 3. Frontend Engineer

**Verdict**: APPROVE WITH CHANGES

**Critical**
- **C3 — Agentation in production layout.**

**Render path**: shop page is a server component; data comes from `unstable_cache` (1 h, tag-invalidated on every edit) — the right design. `force-dynamic` is used because the page checks the owner session to show the owner banner; acceptable.

**Type safety**: `tsc` clean, no `any`, Zod on every server action input.

**Recommendations**
- R11 lint errors (refs during render, setState in effect).
- R10 dark mode persistence.
- `ShopPageTabs` reads `?tab=` in an effect, so the first paint is always Home; read it on the server instead (also better for shared catalog links).
- Split `Catalog.tsx` (R16).
- Remove `cz-shortcut-listen` from `<body>`.

---

## 4. Backend Engineer (server actions + Postgres)

**Verdict**: NEEDS REWORK (C1 and C4 only; everything else is good)

**What is solid**
- Every mutation re-derives the shop from the session (`getShopByOwner(user.id)`) and scopes writes with `and(eq(id), eq(shopId, shop.id))` — no IDOR found in items, categories, orders, reviews, reports, push, theme, shop.
- Admin actions all call `requireAdmin()`; admin is by verified Google email only.
- Order totals computed from DB prices; per-IP and per-shop order limits; unique-code retry.
- Review link token compared with `timingSafeEqual`; edit token stored as a hash.
- Raw SQL uses parameters; `safeUuid` guards the hand-written statements.
- Plan grants use `SELECT ... FOR UPDATE` and single-statement reward claims (no double payout).

**Critical**
- **C1 — photo delete path traversal** (reproduced: `attacker-shop/%2e%2e/victim-shop/logo/abc.jpg` → DELETE `.../media/victim-shop/logo/abc.jpg`).
- **C4 — statement timeouts** on an indexed lookup in production.

**Error path analysis**
| Path | Behaviour |
|------|-----------|
| DB down / timeout | Throws to Next error page (no `error.tsx`) |
| R2 down | Upload returns friendly error; deletes are logged and ignored (correct) |
| Mapbox / Google Maps fetch fails | 5 s timeout, returns null (correct) |
| Push service fails | Logged; dead subscriptions removed (correct) |
| Email (Resend) fails | Logged, never throws (correct for alerts) |

**Resource lifecycle**
| Resource | Created | Cleaned up |
|----------|---------|-----------|
| DB pool | first use, cached on `globalThis` | idle 20 s, max life 30 min — good |
| R2 photos | signed upload | on replace/delete; orphan uploads cleaned by `discardPhotos`; `new/*` never cleaned if the tab is closed (R4) |
| `page_views` rows | every visit | never (R1) |
| Orders | every order | never (state retention period in privacy policy) |

**Recommendations**: R1, R3, R4, R5, R6, R8, R9.

---

## 5. Structural Engineer

**Verdict**: APPROVE WITH CHANGES

**Dependency map**: `app/*` pages → `lib/*` (server-only helpers) → `db/*`. Client components call server actions only. `server-only` is imported in every server lib — good boundary hygiene.

**Recommendations**
- R16 split oversized files.
- `lib/analytics.ts` has no `import "server-only"`; add it.
- Several actions repeat `requireUser` + `getShopByOwner` + "Shop not found" — a `requireShopAction()` helper returning `ActionResult` would remove ~10 copies.

---

## 6. Repo Maintainer

**Verdict**: APPROVE WITH CHANGES

**Convention checklist**
| Item | Status |
|------|--------|
| Single package manager | No — both lockfiles (C7) |
| `pnpm` as dependency | Wrong (C7) |
| Migrations match DB | No (R12) |
| `.env.example` | Missing (R14) |
| README current | No (R14) |
| Large non-app folders committed | `.agents/` (R15), 6.9 MB fonts (C2) |
| Secrets in repo | None found; `.env*` ignored |

`cn` and `shadcn` packages are legitimate (shadcn's own `cn` helper and its Tailwind CSS import).

---

## 7. Production Readiness

**Verdict**: NEEDS REWORK

**Failure mode analysis**
| Failure | Today | Should be |
|---------|-------|-----------|
| DB timeout | Raw error page, already happening | Error boundary + root cause fixed (C4) |
| Bad deploy | No CI gate | CI runs typecheck/lint/build |
| Runtime error in prod | Nobody is told | Sentry / alerts |
| Abuse of public actions | Orders/reports/reviews limited; page views / nearby / uploads not | R1, R3, R4 |

**Environment checklist** (from code + TODO.md)
- [ ] `NEXT_PUBLIC_SITE_URL` = final domain
- [ ] `BETTER_AUTH_SECRET` (≥ 32 chars), `GOOGLE_CLIENT_ID/SECRET`, Google consent screen "In production"
- [ ] `DATABASE_URL` (transaction pooler), `DB_POOL_MAX`
- [ ] `R2_*` + `NEXT_PUBLIC_MEDIA_BASE_URL` on own domain; close `r2.dev` public URL; R2 CORS for the real domain
- [ ] `RESEND_API_KEY`, `EMAIL_FROM` on verified domain
- [ ] `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`
- [ ] `NEXT_PUBLIC_MAPBOX_TOKEN` with URL restriction
- [ ] `ADMIN_EMAILS`, `NEXT_PUBLIC_SUPPORT_WHATSAPP`
- [ ] `GRIEVANCE_OFFICER_NAME`, `GRIEVANCE_EMAIL`
- [ ] Google Search Console + sitemap

**Critical**: C4, C5, C6.

---

## 8. DX Engineer

**Verdict**: APPROVE WITH CHANGES

- Error messages to users are clear and specific (e.g. plan limits explain how to upgrade).
- Developer setup cannot be followed from the README (R14), and a fresh DB cannot be created from migrations (R12).
- `pnpm` is not on PATH in the dev shell; pin it with `packageManager` + Corepack so everyone uses the same version.

---

## 9. Performance Engineer

**Verdict**: APPROVE WITH CHANGES

**Hot path — public shop page**
| Step | Cost |
|------|------|
| Shop data | 1 cached entry per shop (1 h + tag refresh) — good |
| Owner check | session lookup only when a cookie is present |
| Page view | 1 DB insert per new session per page (R1) |
| JS | Agentation bundle for every visitor (C3) |

**Recommendations**: remove Agentation from prod; batch or sample page views; cache Mapbox lookups (R3); ensure `next/image` is used for item photos (remote pattern already set).

---

## 10. Accessibility Engineer

**Verdict**: APPROVE WITH CHANGES

- Icon-only buttons in the shop navbar have `aria-label`s (Favorites, Cart, Call, Directions, dark mode) — good.
- `lang="en-IN"` set; Hindi content should use `lang="hi"` on those elements.
- Tab bar needs `role="tablist"` / `role="tab"` / `aria-selected` (R17).
- Phone input uses `inputMode="numeric"` and `maxLength=10` — good on mobile.
