## 1. Remove Routing-Config Machinery

- [x] 1.1 Delete `proxy.ts` — its rewrite to a locale-segmented path is the direct cause of the 404 and has no role once routing-config mode is dropped.
- [x] 1.2 Delete `i18n/navigation.ts` — `createNavigation` is a routing-config-only API with no meaning once there's no `routing` object with `defineRouting` shape.
- [x] 1.3 Shrink `i18n/routing.ts` to `export const locales = ["en", "es"] as const;` and `export const defaultLocale: (typeof locales)[number] = "en";` — remove the `defineRouting`/`localePrefix` config entirely.

## 2. Fix Locale Resolution

- [x] 2.1 Rewrite `i18n/request.ts`: replace the `requestLocale`-based resolution with a direct read of the `NEXT_LOCALE` cookie via `next/headers`' `cookies()`, falling back to `defaultLocale` from the shrunk `i18n/routing.ts` when the cookie is absent or holds an unsupported value.
- [x] 2.2 Update `global.d.ts`'s `next-intl` module augmentation to import `locales` from the shrunk `i18n/routing.ts` (no longer a `routing.locales` property on a `defineRouting` result).

## 3. Fix the Locale Switcher

- [x] 3.1 Rewrite `components/LocaleSwitcher.tsx`: replace the `next-intl` locale-aware `useRouter().replace(pathname, {locale})` (routing-config-only, now removed) with setting the `NEXT_LOCALE` cookie directly (matching the name/attributes `i18n/request.ts` reads) and calling plain `next/navigation`'s `useRouter().refresh()`. (Cookie write moved into `utils/setLocaleCookie.ts` — the `react-hooks/immutability` ESLint rule flags a direct `document.cookie =` assignment inside a component body; a plain utility function outside the component satisfies it.)

## 4. Verify

- [x] 4.1 Run `bun run build` to confirm no references to the deleted `proxy.ts`/`i18n/navigation.ts` remain and the build succeeds (build output should no longer list a `Proxy (Middleware)` entry). Confirmed: build succeeds, no `Proxy (Middleware)` line.
- [x] 4.2 Run `bun run dev` and `curl` both a bare request and a request with `-b "NEXT_LOCALE=es"` against `/`, confirming HTTP 200 (not 404) and the correct language in each case — same verification method used for the original change, now covering the regression. Confirmed: both return HTTP 200 with `lang="en"`/English and `lang="es"`/Spanish respectively.
