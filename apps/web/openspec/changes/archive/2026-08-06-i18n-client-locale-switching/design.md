## Context

`openspec/config.yaml` flags i18n (library, routing strategy) as an explicit open decision that "the first change that touches i18n must propose and settle." The user has since settled the requirements: English primary, Spanish secondary, and — critically — **no `/en`/`/es` URL segments**; the language must switch from a frontend control only. Two implementation paths were evaluated with the user directly (see below); this design documents the one chosen and why the more obvious-sounding alternative was rejected.

This is a new architectural pattern for the app (its first proxy/middleware file, its first per-request cookie read), so a design doc is warranted per the schema's own criteria.

## Goals / Non-Goals

**Goals:**
- Hide locale entirely from the URL — every route stays exactly as it is today.
- Let Server Components render translated copy correctly on first paint (no reliance on client-only rendering or a post-hydration flash).
- Give components a single, typed way to pull translated strings (`useTranslations`/`getTranslations` from `next-intl`), replacing hardcoded copy going forward.
- Ship a `LocaleSwitcher` control styled to the existing design tokens (`design-system-foundation`).

**Non-Goals:**
- Translating the actual landing-page/pattern-demo copy — no such components exist as real content yet (per `design-system-foundation`, `app/page.tsx` is still a placeholder). This change ships the mechanism and a minimal smoke-test string only.
- Automatic browser-language detection (`Accept-Language` negotiation). First-time visitors default to English; they can switch manually. Can be layered in later without changing this design.
- Any backend REST integration — this is purely a frontend/rendering concern.

## Decisions

**Library: `next-intl` (v4, confirmed compatible with Next.js 16 / React 19) over a hand-rolled `t()` + JSON dictionary.** The user's first answer favored hand-rolled for its simplicity and fit with the project's "no component library" philosophy — but i18n libraries are a content/rendering concern, not a UI-primitive concern, so that project rule doesn't actually argue against a dependency here. `next-intl` gives typed message keys, ICU pluralization/formatting (useful once real copy — including any dynamic AniList/agent-generated text — needs it), and integrates natively with Server Components. The user confirmed this trade-off explicitly.

**Routing: `next-intl` routing config with `localePrefix: "never"`, not the "without i18n routing" mode.** This was the pivotal finding: `next-intl`'s "without i18n routing" mode has no first-class way to resolve a locale server-side without a request-time signal (cookie/header), which is exactly what routing-with-`localePrefix:"never"` already provides while *also* keeping URLs clean. Using the non-routing mode would have meant resolving locale only in the browser (e.g., from `localStorage`), which cannot inform Server Component rendering — forcing every component with translated copy into a Client Component and contradicting the project's "Server Components by default" rule. Routing-mode-with-no-prefix avoids that entirely: URLs stay exactly as the user wants (no `/en`, no `/es`), but the locale is resolved per-request server-side.

**Persistence: `NEXT_LOCALE` cookie (via `next-intl`'s built-in `localeCookie` support), not `localStorage`.** Directly reversing the user's first-pass answer, after showing them the concrete cost (forced Client Components + first-paint language flash on every visit). The cookie is set client-side by `LocaleSwitcher` (no manual `document.cookie` needed — `next-intl`'s proxy handles this once the switcher triggers a request with the new preference) and read server-side in `i18n/request.ts`.

**Mechanism: `proxy.ts` (not `middleware.ts`).** Next.js 16 renamed Middleware to Proxy; behavior is identical, but the file must be named `proxy.ts` at the project root per `node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md`. `next-intl/middleware`'s `createMiddleware(routing)` factory still returns a plain `(request) => response` function — framework-agnostic — so it's assigned as the default export of `proxy.ts` unchanged; only the filename and Next-side wiring differ from `next-intl`'s own examples (which predate the Proxy rename).

**Switch flow: `next-intl`'s own locale-aware `router.replace(pathname, { locale })`, not a manual cookie write.** `next-intl` ships `createNavigation(routing)` (wired up in `i18n/navigation.ts`), which returns a `useRouter()` whose `replace`/`push` accept a `locale` option — internally it writes the `NEXT_LOCALE` cookie (`syncLocaleCookie`, since Next's router cache can otherwise skip a request that would've picked up a changed cookie) and re-navigates to the *same* pathname since `localePrefix: "never"` adds no prefix. `LocaleSwitcher` (`"use client"`) calls `router.replace(pathname, { locale: nextLocale })` using this hook plus `usePathname()` from the same `i18n/navigation.ts` — no raw `document.cookie` access, no separate `router.refresh()` call.

## Risks / Trade-offs

- [`router.refresh()` re-renders the current route's Server Components, which briefly re-fetches server data] → Mitigation: no data fetching exists on Server Components yet in this app (AniList/backend calls are client-side per `design-system-foundation`'s tech stack notes), so this is a no-op cost today; revisit if a future change adds server-side data fetching to translated routes.
- [Every future component with user-facing text must remember to use `next-intl`'s hooks instead of hardcoding strings] → Mitigation: this is already a stated project rule ("No hardcoded UI copy once i18n is in place"); this change is what flips that rule into effect.
- [New dependency (`next-intl`) adds bundle weight and a config surface] → Mitigation: accepted trade-off per the user's explicit choice; `next-intl` is tree-shakeable per-locale (only the active locale's messages are sent to the client for Client Components).
- [Cookie-based locale means the very first request from a brand-new visitor (no cookie yet) always renders English] → Mitigation: matches the stated default (English primary) and the "no auto-detection" non-goal; acceptable.

## Migration Plan

No data migration. Steps: add dependency, add `i18n/routing.ts` + `i18n/request.ts` + `proxy.ts`, add `messages/en.json` + `messages/es.json`, wrap root layout in `NextIntlClientProvider`, add `LocaleSwitcher`. Rollback is a plain `git revert` — no persisted state outside a single cookie, which simply stops being read if reverted.

## Open Questions

None — both open decisions (library, persistence/routing mechanism) were resolved directly with the user during this proposal.
