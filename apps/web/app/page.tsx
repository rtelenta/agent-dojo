import { getTranslations } from "next-intl/server";

export default async function Home() {
  const t = await getTranslations("home");

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
      <h1 className="font-display text-6xl">AGENT DOJO</h1>
      <p className="font-sans max-w-md text-paper/75">{t("placeholder")}</p>
    </div>
  );
}
