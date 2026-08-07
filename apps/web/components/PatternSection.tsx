import Link from "next/link";
import { AgentAvatar } from "./AgentAvatar";
import { EyebrowLabel } from "./EyebrowLabel";
import { KanjiWatermark } from "./KanjiWatermark";

export function PatternSection({
  id,
  kanji,
  eyebrow,
  avatar,
  avatarAlt,
  title,
  titleSize = "default",
  description,
  demoHref,
  demoLabel,
  demoLinkClassName = "mb-12",
  metaRows,
  panelTag,
  diagram,
}: {
  id: string;
  kanji: string;
  eyebrow: string;
  avatar: "eris" | "nina";
  avatarAlt: string;
  title: string;
  titleSize?: "default" | "long";
  description: string;
  demoHref: string;
  demoLabel: string;
  demoLinkClassName?: string;
  metaRows: { label: string; value: string }[];
  panelTag?: string;
  diagram: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="relative overflow-hidden border-t border-paper/16 px-8 py-[88px]"
    >
      <KanjiWatermark glyph={kanji} />
      <div className="relative z-10 mx-auto max-w-[1160px]">
        <EyebrowLabel className="mb-2.5">{eyebrow}</EyebrowLabel>
        <div className="mb-4 flex items-center gap-5">
          <AgentAvatar agent={avatar} alt={avatarAlt} />
          <h2
            className={`font-display tracking-[0.01em] ${
              titleSize === "long"
                ? "text-[clamp(36px,6vw,66px)]"
                : "text-[clamp(40px,6vw,72px)]"
            }`}
          >
            {title}
          </h2>
        </div>
        <p className="font-sans mb-6 max-w-[600px] text-[15px] leading-[1.65] text-paper/75">
          {description}
        </p>
        <Link
          href={demoHref}
          className={`font-mono inline-block border border-paper/40 px-[18px] py-2.5 text-xs tracking-[0.1em] text-paper transition-colors duration-200 hover:border-teal hover:text-teal ${demoLinkClassName}`}
        >
          {demoLabel}
        </Link>
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[280px_1fr]">
          <div>
            {metaRows.map((row) => (
              <div
                key={row.label}
                className="border-t border-paper/16 py-3.5 last:border-b"
              >
                <div className="font-mono text-[11px] tracking-[0.08em] text-paper/50">
                  {row.label}
                </div>
                <div className="font-sans mt-1 text-sm">{row.value}</div>
              </div>
            ))}
          </div>
          <div className="relative border border-paper/16 p-8">
            {panelTag && (
              <div className="font-mono absolute top-3 right-4 text-[10px] tracking-[0.08em] text-paper/40">
                {panelTag}
              </div>
            )}
            <div className={panelTag ? "mt-5" : undefined}>{diagram}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
