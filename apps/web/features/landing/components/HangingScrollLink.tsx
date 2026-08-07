export function HangingScrollLink({
  href,
  num,
  name,
  tagline,
}: {
  href: string;
  num: string;
  name: string;
  tagline: string;
}) {
  return (
    <a
      href={href}
      className="group flex flex-col items-center no-underline"
    >
      <div className="h-[38px] w-[2px] bg-paper/35" />
      <div className="flex min-h-[280px] w-[112px] flex-col items-center justify-between border border-ink/18 bg-paper px-2.5 py-5 text-ink shadow-none transition-[border-color,box-shadow] duration-[250ms] group-hover:border-teal group-hover:shadow-[0_0_22px_rgba(79,201,176,0.35)]">
        <span className="font-mono text-[11px] tracking-[0.1em] text-ink/55">
          {num}
        </span>
        <span className="font-display my-3.5 text-[32px] tracking-[0.04em] [writing-mode:vertical-rl] [text-orientation:mixed]">
          {name}
        </span>
        <span className="text-center text-[11px] leading-[1.35] text-ink/60">
          {tagline}
        </span>
      </div>
    </a>
  );
}
