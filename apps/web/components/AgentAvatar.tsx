import Image, { type StaticImageData } from "next/image";
import Eris from "@/app/assets/eris-chibi.png";
import Nina from "@/app/assets/nina-chibi.png";

const AVATARS: Record<"eris" | "nina", StaticImageData> = {
  eris: Eris,
  nina: Nina,
};

export function AgentAvatar({
  agent,
  alt,
}: {
  agent: "eris" | "nina";
  alt: string;
}) {
  return (
    <Image
      src={AVATARS[agent]}
      alt={alt}
      width={64}
      height={64}
      className="shrink-0"
    />
  );
}
