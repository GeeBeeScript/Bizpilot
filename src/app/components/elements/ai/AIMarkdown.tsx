"use client";

import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/** Assistant replies arrive as markdown (paragraphs, lists, tables). Raw HTML is not rendered. */
const components: Components = {
  p: ({ children }) => <p className="leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="list-disc space-y-1 pl-5 marker:text-subtle">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal space-y-1 pl-5 marker:text-subtle">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-heading">{children}</strong>,
  h1: ({ children }) => <p className="font-heading font-semibold text-heading">{children}</p>,
  h2: ({ children }) => <p className="font-heading font-semibold text-heading">{children}</p>,
  h3: ({ children }) => <p className="font-semibold text-heading">{children}</p>,
  a: ({ children, href }) => (
    <a href={href} className="text-primary underline-offset-2 hover:underline dark:text-info" target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
  code: ({ children }) => <code className="rounded bg-muted px-1 py-0.5 text-[0.8em]">{children}</code>,
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-lg ring-1 ring-border scrollbar-thin">
      <table className="w-full text-left text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted/60 text-muted-foreground">{children}</thead>,
  th: ({ children }) => <th className="px-3 py-2 font-medium whitespace-nowrap">{children}</th>,
  td: ({ children }) => <td className="border-t border-border px-3 py-2 align-top">{children}</td>,
};

export const AIMarkdown = ({ text, className }: { text: string; className?: string }) => (
  <div className={cn("space-y-2.5 text-sm text-foreground", className)}>
    <Markdown remarkPlugins={[remarkGfm]} components={components}>
      {text}
    </Markdown>
  </div>
);
