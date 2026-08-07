import { getTranslations } from "next-intl/server";

const COLUMNS = ["data", "patterns", "thisPage"] as const;

export async function HowItWorks() {
  const t = await getTranslations("landing.howItWorks");

  return (
    <section className="border-t border-paper/16 px-8 py-14">
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-0">
        {COLUMNS.map((column, i) => (
          <div
            key={column}
            className={
              i === 0
                ? "sm:pr-7"
                : "sm:border-l sm:border-paper/16 sm:px-7 last:pr-0"
            }
          >
            <div className="font-display mb-2.5 text-[22px] tracking-[0.06em]">
              {t(`${column}.title`)}
            </div>
            <p className="font-sans text-sm leading-[1.65] text-paper/70">
              {t(`${column}.body`)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
