import ReactMarkdown, { type Components } from "react-markdown";

/**
 * Renders Markdown-formatted AI output inside the trace log's teal monospace
 * styling. Used only for the single streaming entry per pattern run — plain
 * transition/error lines render as raw text, not through this component.
 *
 * No raw-HTML support (react-markdown's default): backend output can be
 * influenced by user-supplied titles/queries, so embedded HTML must stay
 * inert text rather than being executed.
 */
const markdownComponents: Components = {
  h1: ({ children }) => (
    <div className="mt-1.5 mb-1 font-bold text-paper">{children}</div>
  ),
  h2: ({ children }) => (
    <div className="mt-1.5 mb-1 font-bold text-paper">{children}</div>
  ),
  h3: ({ children }) => (
    <div className="mt-1.5 mb-1 font-bold text-paper">{children}</div>
  ),
  p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-bold text-paper">{children}</strong>,
  ul: ({ children }) => <ul className="mb-1 list-disc pl-4">{children}</ul>,
  ol: ({ children }) => <ol className="mb-1 list-decimal pl-4">{children}</ol>,
  li: ({ children }) => <li>{children}</li>,
  code: ({ children }) => (
    <code className="bg-paper/10 px-1 py-0.5">{children}</code>
  ),
};

export function StreamedMarkdown({ text }: { text: string }) {
  return (
    <span className="inline">
      <ReactMarkdown components={markdownComponents}>{text}</ReactMarkdown>
    </span>
  );
}
