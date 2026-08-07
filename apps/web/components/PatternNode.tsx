export type NodeStatus = "queued" | "running" | "streaming" | "done";

const STATUS_LABEL: Record<NodeStatus, string> = {
  queued: "QUEUED",
  running: "RUNNING…",
  streaming: "STREAMING…",
  done: "DONE",
};

const STATUS_TEXT_CLASS: Record<NodeStatus, string> = {
  queued: "text-ink/40",
  running: "text-teal",
  streaming: "text-teal",
  done: "text-hanko",
};

/**
 * Shared visual treatment for every "node" card in the pattern diagrams:
 * the cream card + border/glow/stamp per status. Exported so interactive
 * elements (e.g. the Router's clickable title chips) can reuse the same
 * classes on a `<button>` instead of this component's `<div>`.
 */
export function patternNodeClassName(status: NodeStatus, className = "") {
  return [
    "relative min-w-[150px] border bg-paper px-4 py-3.5 text-ink transition-[box-shadow,border-color] duration-300",
    status === "done" ? "border-hanko" : "border-ink/18",
    status === "running" || status === "streaming"
      ? "border-teal animate-teal-pulse"
      : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export function HankoStamp() {
  return (
    <div className="animate-hanko-pop absolute -top-2.5 -right-2.5 flex h-[26px] w-[26px] items-center justify-center bg-hanko text-[13px] text-paper">
      完
    </div>
  );
}

export function PatternNode({
  status,
  label,
  sub,
  size = "md",
  align = "left",
  showStatusLabel = false,
  className,
}: {
  status: NodeStatus;
  label: string;
  sub?: string;
  size?: "md" | "sm";
  align?: "left" | "center";
  showStatusLabel?: boolean;
  className?: string;
}) {
  return (
    <div
      className={patternNodeClassName(
        status,
        `${align === "center" ? "text-center" : "text-left"} ${className ?? ""}`,
      )}
    >
      {status === "done" && <HankoStamp />}
      <div
        className={`font-display tracking-wide ${size === "md" ? "text-lg" : "text-base"}`}
      >
        {label}
      </div>
      {sub && (
        <div className="font-sans mt-1.5 text-[11.5px] leading-[1.4] text-ink/65">
          {sub}
        </div>
      )}
      {showStatusLabel && (
        <div
          className={`font-mono mt-2 text-[10.5px] tracking-wide ${STATUS_TEXT_CLASS[status]}`}
        >
          {STATUS_LABEL[status]}
        </div>
      )}
    </div>
  );
}

export function NodeConnector() {
  return (
    <div className="font-mono self-center text-paper/35" aria-hidden>
      →
    </div>
  );
}
