"use client";

import { useState } from "react";
import { ArrowUp, FileText, FolderKanban, Sparkles, UserGroup } from "lucide-react";

const suggestions = [
  "Which clients are at risk this month?",
  "Summarize Northwind's contract",
  "Draft this week's status update",
];

const sources = [
  { label: "Clients", icon: UserGroup },
  { label: "Projects", icon: FolderKanban },
  { label: "Documents", icon: FileText },
] as const;

/**
 * "What do you want to know?" prompt (Clay-style build box). Submitting sends the visitor to
 * signup with their question, so the first thing they see in the product is an answer.
 */
export const AskBox = () => {
  const [q, setQ] = useState("");
  const [on, setOn] = useState<Record<string, boolean>>({ Clients: true, Projects: true, Documents: true });

  return (
    <form action="/signup" method="get" className="mx-auto max-w-3xl">
      <div className="mk-ask">
        <label htmlFor="mk-ask" className="sr-only">
          Ask BizPilot AI about your business
        </label>
        <textarea
          id="mk-ask"
          name="ask"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Which projects are behind schedule, and what's blocking them?"
          maxLength={300}
        />
        <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
          <span className="flex items-center gap-1.5 pr-1 text-[0.8rem] text-(--mk-text-3)">
            <Sparkles className="size-3.5 text-(--mk-gold)" aria-hidden /> Search across
          </span>
          {sources.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              className="mk-suggest gap-1.5"
              aria-pressed={on[label]}
              onClick={() => setOn((o) => ({ ...o, [label]: !o[label] }))}
            >
              <Icon className="size-3.5" aria-hidden />
              {label}
            </button>
          ))}
          <button
            type="submit"
            aria-label="Ask"
            className="mk-btn mk-btn-ink ml-auto size-11! p-0!"
          >
            <ArrowUp aria-hidden />
          </button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {suggestions.map((s) => (
          <button key={s} type="button" className="mk-suggest" onClick={() => setQ(s)}>
            {s}
          </button>
        ))}
      </div>
    </form>
  );
};
