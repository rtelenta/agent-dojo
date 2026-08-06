## Why

Since `i18n-client-locale-switching` landed, every request to `/` returns **404**. Root cause confirmed by reproducing locally: `next-intl`'s `createMiddleware(routing)` — even configured with `localePrefix: "never"` — always internally rewrites the request to a locale-prefixed path (`x-middleware-rewrite: /en` observed on `GET /`) so Server Components can read the locale from a route segment. The app's routes are flat (`app/page.tsx`, no `app/[locale]/...` segment), so that internal rewrite target matches no route and Next falls through to its 404 page. The chosen implementation (routing-config + proxy) was architecturally incompatible with the flat route structure this project uses and was never actually going to work without adding an `app/[locale]` segment — which the original change explicitly ruled out.

## What Changes

- Switch from `next-intl`'s **routing-config mode** (`defineRouting` + `createMiddleware`/`proxy.ts`, which requires an `app/[locale]` segment to receive its internal rewrite) to its **request-only mode**: `i18n/request.ts` reads the `NEXT_LOCALE` cookie directly via `next/headers`' `cookies()`, with no middleware/proxy and no route restructuring. This is the actual no-URL-segment path — the routing-config approach never was, regardless of `localePrefix`.
- **BREAKING** (internal, pre-release): remove `proxy.ts` and `i18n/navigation.ts` (both were routing-mode-only APIs that don't exist/apply in request-only mode).
- `components/LocaleSwitcher.tsx`: switch from `next-intl`'s locale-aware `useRouter().replace(pathname, {locale})` (a routing-mode API, now removed) to setting the `NEXT_LOCALE` cookie directly and calling plain `next/navigation`'s `router.refresh()` — functionally the same user-facing behavior (no navigation, no URL change), just without the routing layer that was causing the 404.
- `i18n/routing.ts` is simplified to just the locale list/default (still needed by `i18n/request.ts` and for typing `global.d.ts`), with no `defineRouting`/`localePrefix` config since there's no routing layer left to configure.

## Capabilities

### New Capabilities
_None._

### Modified Capabilities
- `i18n`: tighten "Server-rendered locale resolution" to explicitly prohibit depending on an app route segment (e.g. `[locale]`) to resolve the locale, and add a scenario asserting the root route renders successfully (not a 404). The prior wording was permissive enough to allow the exact broken implementation this change fixes — the requirement's *intent* (server-side resolution, no URL segments) was always this, but it wasn't stated precisely enough to have caught the bug in spec review.

## Impact

- `proxy.ts` — deleted.
- `i18n/navigation.ts` — deleted.
- `i18n/routing.ts` — simplified (no `defineRouting`, no `localePrefix`).
- `i18n/request.ts` — reads the cookie directly instead of relying on `requestLocale` (which was only ever populated by the now-removed proxy).
- `components/LocaleSwitcher.tsx` — switching mechanism changes (cookie write + `router.refresh()` instead of locale-aware `router.replace`).
- `next.config.ts`'s `createNextIntlPlugin()` wrap is unaffected — still needed to locate `i18n/request.ts` regardless of routing mode.
- No AniList/backend impact — purely a frontend rendering fix.
