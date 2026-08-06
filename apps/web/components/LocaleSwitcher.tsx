"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { locales } from "@/i18n/routing";
import { setLocaleCookie } from "@/utils/setLocaleCookie";

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();

  function switchLocale(nextLocale: string) {
    setLocaleCookie(nextLocale);
    router.refresh();
  }

  return (
    <div className="font-mono flex gap-2 text-xs">
      {locales.map((nextLocale) => (
        <button
          key={nextLocale}
          type="button"
          onClick={() => switchLocale(nextLocale)}
          disabled={nextLocale === locale}
          className={`border px-2 py-1 uppercase ${
            nextLocale === locale
              ? "border-teal text-teal"
              : "border-paper/40 text-paper/60 hover:border-paper/75 hover:text-paper"
          }`}
        >
          {nextLocale}
        </button>
      ))}
    </div>
  );
}
