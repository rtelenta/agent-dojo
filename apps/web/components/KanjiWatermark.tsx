export function KanjiWatermark({ glyph }: { glyph: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -top-10 -right-5 z-0 font-serif text-paper/[4.5%] leading-none"
      style={{ fontSize: "clamp(200px, 26vw, 360px)" }}
    >
      {glyph}
    </div>
  );
}
