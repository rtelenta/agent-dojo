## Why

English and Spanish are both required audiences for this portfolio piece (per `openspec/config.yaml`), but no i18n mechanism exists yet and the approach was explicitly left undecided pending a change that settles it. This change settles it: the library, the persistence mechanism, and the routing strategy (no `/en`/`/es` URL segments — the user wants a plain-language toggle, not internationalized routing).

## What Changes

- Add `next-intl` and configure it in its **no-URL-prefix routing mode** (`localePrefix: "never"`): a `proxy.ts` (Next 16's renamed middleware) reads/sets a `NEXT_LOCALE` cookie per request so `en`/`es` never appear in the URL, while `i18n/request.ts` resolves the locale server-side from that cookie — meaning translated content can still render in **Server Components** (no forced client-side-only rendering).
- Add `messages/en.json` and `messages/es.json` dictionaries and wire `NextIntlClientProvider` into the root layout.
- Add a client-side `LocaleSwitcher` component (design-system tokens: `font-mono`, ink/paper/teal) that sets the cookie and calls `router.refresh()` — no navigation, no route change, matches "just in the frontend."
- **BREAKING** (to project convention, not runtime): any component that renders translated copy must become (or already be) a Client/Server Component using `useTranslations`/`getTranslations` from `next-intl` instead of hardcoded English strings — this doesn't force Client Components (Server Components can use `getTranslations` since locale resolves server-side via the cookie), but it does mean hardcoded UI copy is no longer allowed once this lands, per the existing "no hardcoded UI copy once i18n is in place" rule.
- No content is being translated in this change beyond a minimal smoke-test string (mirrors how `design-system-foundation` shipped tokens before `landing` consumed them) — translating the actual landing/demo copy is separate, later work once real components exist to hold it.

## Capabilities

### New Capabilities
- `i18n`: locale resolution (cookie + proxy, default `en`), the dictionary/message-loading mechanism, and the client-triggered locale switch — the foundation every future feature's user-facing copy is built against.

### Modified Capabilities
_None — no existing spec currently governs UI copy or routing._

## Impact

- New files: `proxy.ts`, `i18n/routing.ts`, `i18n/request.ts`, `messages/en.json`, `messages/es.json`, `components/LocaleSwitcher.tsx`.
- `app/layout.tsx`: wrap children in `NextIntlClientProvider`, set `<html lang>` dynamically from the resolved locale.
- `package.json`: new dependency `next-intl`.
- Purely presentational/config — no AniList or backend REST calls involved.
- Backend REST contract remains unaffected and still undecided (out of scope here, as before).
