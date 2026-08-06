## Context

`i18n-client-locale-switching` shipped `next-intl` configured with `defineRouting({ locales, defaultLocale, localePrefix: "never" })` plus `createMiddleware(routing)` wired into `proxy.ts`. Reproducing the reported bug locally confirmed the mechanism: a bare `GET /` returns HTTP 404, and the response carries `x-middleware-rewrite: /en`. `next-intl`'s routing-config middleware **always** rewrites the request internally to a locale-segmented path — `localePrefix: "never"` only controls what the *external* URL looks like, not whether an internal rewrite happens — so that `i18n/request.ts`'s `requestLocale` can be populated from the (internally rewritten) route segment. Since this app's routes are flat (`app/page.tsx`, no `app/[locale]/page.tsx`), the rewrite target matches nothing and Next 404s.

This confirms the routing-config approach fundamentally requires an `app/[locale]` segment to exist, regardless of prefix mode. That contradicts the original change's explicit requirement (no `/en`/`/es` in the URL, and — implicitly, since it was never proposed — no route restructuring). The fix is to drop routing-config mode entirely in favor of `next-intl`'s other supported mode: reading the locale directly in `i18n/request.ts` from the cookie, with no middleware and no route segment involved at all.

## Goals / Non-Goals

**Goals:**
- `/` (and every route) renders successfully, server-side, in the correct language — no 404, no route restructuring.
- Preserve every user-facing behavior from the original change: no URL segments, server-rendered-first translated content, client-triggered switch with no navigation, typed messages.
- Keep the fix minimal — this is a bug fix, not a re-scoping.

**Non-Goals:**
- Re-opening the library/persistence decisions already settled in `i18n-client-locale-switching` (still `next-intl`, still a cookie). Only the *routing mode* within `next-intl` changes.
- Any content/copy changes.

## Decisions

**Switch to `next-intl` request-only mode (no `defineRouting`/`createMiddleware`/`proxy.ts`).** This is the mode `next-intl` documents for apps with no route-based locale segmentation at all: `i18n/request.ts`'s `getRequestConfig` callback reads `next/headers`' `cookies()` directly (`cookieStore.get("NEXT_LOCALE")?.value ?? defaultLocale`) instead of destructuring `requestLocale` (which only routing-config mode populates). No proxy is needed because there's no route rewriting involved — the locale is just request state read like any other cookie-backed preference.

Why this wasn't caught during the original design: the design doc reasoned correctly that a *client-only* signal (`localStorage`) couldn't inform Server Components, and concluded routing-config-with-`localePrefix:"never"` was needed to get a *request-time* signal to the server. That conclusion was too narrow — a cookie is already a request-time signal, readable directly via `cookies()` in `i18n/request.ts` without any routing/middleware layer at all. The routing-config machinery was unnecessary complexity that happened to also be broken for this app's flat route structure.

**`i18n/navigation.ts` and `proxy.ts` are deleted, not fixed.** Both are routing-config-only APIs (`createNavigation` composes against a `routing` object; `createMiddleware` *is* the thing causing the rewrite). Neither has a role once routing-config mode is dropped.

**`LocaleSwitcher` switches from `next-intl`'s locale-aware `router.replace(pathname, {locale})` to a direct cookie write + plain `router.refresh()`.** Without routing-config mode there's no `next-intl` navigation API to call. Setting `document.cookie` directly (matching the cookie name/attributes `i18n/request.ts` reads) and calling `next/navigation`'s `useRouter().refresh()` (not `next-intl`'s, since that no longer exists) re-runs Server Components server-side, which re-invokes `i18n/request.ts` and picks up the new cookie — same user-facing result (no navigation, no URL change) as before.

**`i18n/routing.ts` is kept but shrunk** to just `export const locales = ["en", "es"] as const; export const defaultLocale = "en";` — `i18n/request.ts` and `global.d.ts`'s type augmentation both still need the locale list, but there's no `defineRouting` config left to hold (no `localePrefix`, no middleware-facing shape).

## Risks / Trade-offs

- [Losing `next-intl`'s built-in cookie-sync-vs-router-cache handling that `syncLocaleCookie` provided in routing-config mode] → Mitigation: `router.refresh()` forces a fresh server render unconditionally (it doesn't rely on Next's router cache recognizing a change), so the specific problem `syncLocaleCookie` guarded against doesn't apply here.
- [Manual cookie-attribute handling (path, sameSite) in `LocaleSwitcher` needs to match what `i18n/request.ts` expects] → Mitigation: small, explicit, tested locally (same verification method as the original change: `curl` with/without the cookie).
- [This is the second design iteration for the same capability in one day] → Mitigation: root cause is now verified by direct reproduction (not inferred from docs alone), so this fix is grounded in observed behavior, not another documentation read.

## Migration Plan

Delete `proxy.ts` and `i18n/navigation.ts`; shrink `i18n/routing.ts`; rewrite `i18n/request.ts`'s locale resolution; rewrite `LocaleSwitcher`'s switch mechanism. No data migration — the `NEXT_LOCALE` cookie name/shape is unchanged, so a visitor's existing cookie continues to work. Rollback is `git revert`.

## Open Questions

None — root cause and fix are both confirmed by direct local reproduction (curl showing the 404 and the `x-middleware-rewrite: /en` header before the fix; will re-verify the same way after).
