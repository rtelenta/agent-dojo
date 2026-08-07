import { getTranslations } from "next-intl/server";

export async function Footer() {
  const t = await getTranslations("landing.footer");

  return (
    <footer className="flex flex-wrap justify-between gap-3 border-t border-paper/16 px-8 py-9">
      <div className="font-mono text-xs tracking-[0.08em] text-paper/50">
        {t("brand")}
      </div>
      <div className="font-mono text-xs tracking-[0.08em] text-paper/50">
        {t("dataVia")}
      </div>
    </footer>
  );
}
