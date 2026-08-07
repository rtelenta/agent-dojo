const VARIANT_CLASS = {
  section: "text-xs tracking-[0.12em] text-paper/50",
  hero: "text-xs tracking-[0.28em] text-paper/55",
} as const;

export function EyebrowLabel({
  children,
  variant = "section",
  className = "",
}: {
  children: React.ReactNode;
  variant?: keyof typeof VARIANT_CLASS;
  className?: string;
}) {
  return (
    <div className={`font-mono ${VARIANT_CLASS[variant]} ${className}`}>
      {children}
    </div>
  );
}
