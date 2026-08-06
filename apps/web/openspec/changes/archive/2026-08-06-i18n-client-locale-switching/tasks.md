## 1. Dependency & Routing Config

- [x] 1.1 Add `next-intl` to `package.json` dependencies.
- [x] 1.2 Create `i18n/routing.ts` exporting `routing = defineRouting({ locales: ["en", "es"], defaultLocale: "en", localePrefix: "never", localeCookie: { name: "NEXT_LOCALE" } })`. (Implemented without an explicit `localeCookie` — verified against the installed `next-intl@4.13.5` source that the default is already `{ name: "NEXT_LOCALE", sameSite: "lax" }`.)
- [x] 1.3 Create `i18n/request.ts` exporting `getRequestConfig` that resolves the locale from the routing config's cookie (falling back to `routing.defaultLocale`) and loads the matching `messages/<locale>.json`.
- [x] 1.4 Create `proxy.ts` at the project root: default-export `createMiddleware(routing)` from `next-intl/middleware`, with a `matcher` config that excludes `_next` and static files. (Named `proxy.ts`, not `middleware.ts` — Next.js 16 renamed Middleware to Proxy; the exported function itself is unaffected.) Verified in the build output as `ƒ Proxy (Middleware)`.
- [x] 1.5 Wrap `next.config.ts` with `createNextIntlPlugin()` from `next-intl/plugin` so the plugin can locate `i18n/request.ts`.
- [x] 1.6 Create `i18n/navigation.ts` exporting `{ Link, usePathname, useRouter, redirect, getPathname } = createNavigation(routing)` from `next-intl/navigation` — this is what `LocaleSwitcher` uses to switch locale (its `useRouter().replace` handles the `NEXT_LOCALE` cookie write internally; no manual `document.cookie` code needed).
- [x] 1.7 (added during implementation, not in original plan) Create `global.d.ts` augmenting `next-intl`'s `AppConfig` (`Locale`, `Messages` typed from `routing.locales`/`messages/en.json`) — required for the "Typed translation source" spec requirement (missing keys fail type-checking); the original task list didn't call this out explicitly.

## 2. Message Dictionaries

- [x] 2.1 Create `messages/en.json` with a single smoke-test namespace/key (e.g. `home.placeholder`).
- [x] 2.2 Create `messages/es.json` with the Spanish translation of the same key.

## 3. Provider Wiring

- [x] 3.1 Update `app/layout.tsx`: resolve the locale and messages via `next-intl/server`'s `getLocale()`/`getMessages()`, set `<html lang={locale}>` dynamically (replacing the hardcoded `lang="en"`), and wrap `children` in `NextIntlClientProvider`.

## 4. Locale Switcher

- [x] 4.1 Create `components/LocaleSwitcher.tsx` — a Client Component rendering an EN/ES toggle styled with existing design tokens (`font-mono`, `border-paper/40`, `text-teal` on the active option), using `useLocale()` (from `next-intl`) to read the active locale and `useRouter()`/`usePathname()` (from `i18n/navigation.ts`) to switch via `router.replace(pathname, { locale: nextLocale })`.
- [x] 4.2 Render `LocaleSwitcher` in `app/layout.tsx` so it's visible on every page (temporary placement — the `landing` feature change will move it into a real header).

## 5. Smoke Test

- [x] 5.1 Replace the hardcoded placeholder copy in `app/page.tsx` with the `home.placeholder` translation key via `useTranslations`/`getTranslations`, proving server-rendered translation and the client switch both work end-to-end. Verified with `bun run dev` + `curl`: default request renders `lang="en"` with English copy; a `NEXT_LOCALE=es` cookie renders `lang="es"` with the Spanish copy.
