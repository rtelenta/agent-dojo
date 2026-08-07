import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Eris from "@/app/assets/eris.png";
import Nina from "@/app/assets/nina.png";
import { EyebrowLabel } from "@/components/EyebrowLabel";
import { HangingScrollLink } from "./HangingScrollLink";

const PATTERN_IDS = ["pipeline", "router", "reflection", "orchestrator"] as const;

export async function Hero() {
  const t = await getTranslations("landing.hero");
  const tPatterns = await getTranslations("landing.patterns");

  return (
    <section className="relative overflow-hidden px-8 pt-24 pb-16 text-center">
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-7">
        <Image
          src={Eris}
          alt="Eris, dojo guardian"
          width={150}
          height={440}
          className="hidden shrink-0 lg:block"
        />
        <div className="min-w-[280px] max-w-[760px] flex-1">
          <EyebrowLabel variant="hero" className="mb-[18px]">
            {t("kicker")}
          </EyebrowLabel>
          <h1 className="font-display text-[clamp(64px,12vw,168px)] leading-[0.9] tracking-[0.01em]">
            AGENT DOJO
          </h1>
          <p className="font-sans mx-auto mt-[26px] max-w-[560px] text-[17px] leading-[1.6] text-paper/75">
            {t("subtitle")}
          </p>
          <div className="font-mono mt-[14px] text-xs tracking-[0.06em] text-teal/85">
            {t("apiNote")}
          </div>

          <div className="mt-20 flex flex-col items-center">
            <div className="h-[5px] w-[min(760px,90vw)] bg-paper" />
            <div className="flex flex-wrap justify-center gap-14">
              {PATTERN_IDS.map((id) => (
                <HangingScrollLink
                  key={id}
                  href={`#${id}`}
                  num={tPatterns(`${id}.num`)}
                  name={tPatterns(`${id}.name`)}
                  tagline={tPatterns(`${id}.tagline`)}
                />
              ))}
            </div>
          </div>
        </div>
        <Image
          src={Nina}
          alt="Nina, dojo guardian"
          width={150}
          height={440}
          className="hidden shrink-0 lg:block"
        />
      </div>
    </section>
  );
}
