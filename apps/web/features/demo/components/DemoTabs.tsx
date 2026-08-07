"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { DEMO_PATTERNS, type DemoTab } from "../constants";

export function DemoTabs({
  activeTab,
  onSelectTab,
}: {
  activeTab: DemoTab;
  onSelectTab: (tab: DemoTab) => void;
}) {
  const t = useTranslations("demo");

  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-paper/16 bg-ink px-8 py-5">
      <Link
        href="/"
        className="font-mono text-xs tracking-[0.1em] text-paper/60 no-underline"
      >
        {t("backLink")}
      </Link>
      <div className="flex">
        {DEMO_PATTERNS.map((pattern) => {
          const isActive = pattern.id === activeTab;
          return (
            <button
              key={pattern.id}
              type="button"
              onClick={() => onSelectTab(pattern.id)}
              className={`font-display border-b-[3px] px-5 py-4 text-[19px] tracking-[0.04em] transition-colors duration-[250ms] ${
                isActive
                  ? "border-teal text-paper [text-shadow:0_0_12px_rgba(79,201,176,0.5)]"
                  : "border-transparent text-paper/50"
              }`}
            >
              {pattern.kanji} {t(`tabs.${pattern.id}`)}
            </button>
          );
        })}
      </div>
      <div className="font-mono flex items-center gap-1.5 text-[11px] tracking-[0.08em] text-teal/85">
        <span className="h-[7px] w-[7px] animate-blink bg-teal" />
        {t("liveStatus")}
      </div>
    </div>
  );
}
