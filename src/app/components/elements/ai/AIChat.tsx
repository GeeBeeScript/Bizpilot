"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUp,
  Copy,
  OctagonX,
  Paperclip,
  RotateCw,
  Square,
  ThumbsDown,
  ThumbsUp,
  Target,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { AILoader, StreamingCaret } from "@/app/components/loaders/AILoader";
import { Kbd } from "@/app/components/generalUIcomp/Kbd";
import { currentUser } from "@/lib/mock/people";
import { aiStages } from "@/lib/mock/ai";
import { notify } from "@/lib/notify";
import { cn } from "@/lib/utils";
import type { AIMessage, AIProposedAction, AIScope, Person } from "@/types";
import { UserAvatar } from "@/app/components/generalUIcomp/UserAvatar";
import { AIGeneratedLabel } from "./AIMark";
import { CompanionOrb } from "@/app/components/marketing/Companion";
import { Sparkle } from "@/app/components/marketing/Shapes";
import { AIBlocks, CitationList } from "./AIBlocks";
import { AIMarkdown } from "./AIMarkdown";
import { useQuickCreate } from "@/context/quickCreateContext";
import { ALLOWED_DOCUMENT_TYPES } from "@/lib/upload-validation";

export const ContextIndicator = ({
  scope,
  className,
}: {
  scope: AIScope;
  className?: string;
}) => (
  <span
    className={cn(
      "inline-flex max-w-full items-center gap-1.5 rounded-full bg-primary/8 px-2.5 py-1 text-xs text-foreground ring-1 ring-primary/15",
      className,
    )}
  >
    <Target
      className="size-3.5 shrink-0 text-primary dark:text-info"
      aria-hidden
    />
    <span className="text-muted-foreground">Context:</span>
    <span className="truncate font-medium">{scope.label}</span>
  </span>
);

const AssistantMessage = ({
  m,
  reveal,
  live,
  onRetry,
  onAction,
}: {
  m: AIMessage;
  reveal?: number;
  live?: boolean;
  onRetry: () => void;
  onAction: (a: AIProposedAction) => void;
}) => (
  // Phones: the orb sits in the name row and the answer uses the full width
  <div className="flex gap-3">
    <CompanionOrb
      size={28}
      thinking={m.status === "thinking" || m.status === "streaming"}
      className="mt-0.5 shrink-0 max-sm:hidden"
    />
    <div className="min-w-0 flex-1 space-y-2">
      <div className="flex items-center gap-2">
        <CompanionOrb
          size={22}
          thinking={m.status === "thinking" || m.status === "streaming"}
          className="shrink-0 sm:hidden"
        />
        <span className="text-xs font-semibold text-heading">Managely AI</span>
        {m.status === "done" && <AIGeneratedLabel />}
      </div>

      {m.status === "thinking" && (
        // live replies show the tool being used; the demo cycles sample stages
        <AILoader stages={aiStages} message={live ? (m.activity ?? "Thinking…") : undefined} bare />
      )}

      {/* Live replies: streamed markdown text */}
      {!m.blocks && m.text && m.status !== "thinking" && (
        <div className="relative">
          <AIMarkdown text={m.text} />
          {m.status === "streaming" && <StreamingCaret />}
        </div>
      )}
      {m.status === "streaming" && m.activity && (
        <p className="text-xs text-muted-foreground" role="status">
          {m.activity}
        </p>
      )}

      {m.status === "error" && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-lg bg-danger/6 px-3 py-2.5 ring-1 ring-danger/25"
        >
          <OctagonX className="size-4 text-danger" aria-hidden />
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-medium text-heading">Generation failed</p>
            <p className="text-xs text-muted-foreground">
              Your question and the conversation are saved. Nothing was changed.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={onRetry}>
            <RotateCw /> Retry
          </Button>
        </div>
      )}

      {m.blocks &&
        (m.status === "streaming" ||
          m.status === "done" ||
          m.status === "stopped") && (
          <div className="relative">
            <AIBlocks
              blocks={m.blocks}
              citations={m.citations}
              revealChars={
                m.status === "streaming"
                  ? reveal
                  : m.status === "stopped"
                    ? reveal
                    : undefined
              }
              onActionChange={onAction}
            />
            {m.status === "streaming" && <StreamingCaret />}
          </div>
        )}

      {m.status === "stopped" && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          Generation stopped.
          <button className="text-primary hover:underline" onClick={onRetry}>
            Regenerate
          </button>
        </p>
      )}

      {m.status === "done" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-3 pt-1"
        >
          {m.citations && <CitationList citations={m.citations} />}
          <div className="flex items-center gap-0.5 text-muted-foreground">
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Helpful"
              onClick={() => notify.info("Thanks for the feedback")}
            >
              <ThumbsUp />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Not helpful"
              onClick={() => notify.info("Thanks — we'll use this to improve")}
            >
              <ThumbsDown />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Copy answer"
              onClick={() => {
                if (m.text) void navigator.clipboard?.writeText(m.text);
                notify.success("Copied");
              }}
            >
              <Copy />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Regenerate"
              onClick={onRetry}
            >
              <RotateCw />
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  </div>
);

type AIChatProps = {
  scope: AIScope;
  suggestions: string[];
  messages: AIMessage[];
  reveal: Record<string, number>;
  busy: boolean;
  onSend: (text: string) => void;
  onRetry: (assistantId: string) => void;
  onStop: () => void;
  onAction: (messageId: string, a: AIProposedAction) => void;
  /** replies come from /api/chat (markdown text + tool status) rather than the demo mock */
  live?: boolean;
  /** the signed-in user, for their message avatar (demo falls back to the sample user) */
  me?: Person;
  /** embedded = inside a client/project tab */
  variant?: "full" | "embedded";
  /** Phones: a context picker shown in the composer (the page header has it on larger screens) */
  contextSlot?: React.ReactNode;
  className?: string;
};

/** AI conversation surface (§13.3–13.8) */
export const AIChat = ({
  scope,
  suggestions,
  messages,
  reveal,
  busy,
  onSend,
  onRetry,
  onStop,
  onAction,
  live,
  me,
  variant = "full",
  contextSlot,
  className,
}: AIChatProps) => {
  const [input, setInput] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  // Attach: the paperclip opens the device file picker; picked files go to the upload drawer
  // (straight into the project when the chat is about one), and the AI can use them once indexed
  const filePicker = useRef<HTMLInputElement>(null);
  const { openCreate } = useQuickCreate();
  const attach = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (filePicker.current) filePicker.current.value = "";
    if (!files.length) return;
    openCreate("document", { files, projectId: scope.kind === "project" ? scope.id : undefined });
  };

  // Follow the conversation; the empty state stays at the top so the greeting is seen first
  useEffect(() => {
    const el = scroller.current;
    if (el && messages.length) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, reveal]);

  const submit = (text = input) => {
    if (!text.trim() || busy) return;
    onSend(text);
    setInput("");
    textarea.current?.focus();
  };

  const empty = messages.length === 0;

  return (
    <div className={cn("mk-art flex min-h-0 flex-col", className)}>
      <div
        ref={scroller}
        className="min-h-0 flex-1 overflow-y-auto scrollbar-thin"
        aria-live="polite"
      >
        <div
          className={cn(
            "mx-auto w-full max-w-3xl px-4 md:px-6",
            variant === "full" ? "py-6" : "py-4",
          )}
        >
          {empty ? (
            <div
              className={cn(
                "flex flex-col items-center text-center",
                variant === "full" ? "pt-4 md:pt-[8vh]" : "pt-6",
              )}
            >
              <div className="relative mt-4 mb-5 md:mt-0" aria-hidden>
                <div className="absolute inset-0 -z-10 scale-[2.4] rounded-full bg-primary-gold/18 blur-2xl" />
                {/* The companion greets you and follows the pointer */}
                <CompanionOrb size={variant === "full" ? 84 : 64} track className="mk-bob" />
                <Sparkle size={14} tone="gold" className="mk-twinkle absolute -top-1 -right-4" />
                <Sparkle size={10} tone="gold" className="mk-twinkle absolute bottom-1 -left-5 [animation-delay:-1.2s]" />
              </div>
              <h2 className="font-heading text-lg font-semibold text-heading">
                What can I help you with?
              </h2>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                I can answer questions, summarize and recommend actions using{" "}
                {scope.kind === "workspace" ? (
                  "your clients, projects, tasks and documents"
                ) : (
                  <span className="font-medium text-foreground">
                    {scope.label}
                  </span>
                )}
                . I&apos;ll always ask before changing anything.
              </p>
              <p className="mt-8 mb-2 self-start text-[0.7rem] font-semibold tracking-wide text-subtle uppercase sm:hidden">
                Try asking
              </p>
              {/* Phones: a tappable list (one row each, arrow on the right); larger screens: a 2-column grid of cards */}
              <div className="grid w-full max-w-2xl gap-2 sm:mt-6 sm:grid-cols-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => submit(s)}
                    className="glass group/sug flex min-h-12 items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm text-foreground outline-none transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:lift hover:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--ai)_45%,transparent)] focus-visible:ring-2 focus-visible:ring-ai/50 active:translate-y-0 active:scale-[0.98] sm:block sm:py-3"
                  >
                    <span className="min-w-0 flex-1 sm:block">{s}</span>
                    <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground transition-colors group-hover/sug:text-ai-ink sm:mt-1">
                      <span className="max-sm:sr-only">Ask</span> <span className="transition-transform duration-200 group-hover/sug:translate-x-0.5">→</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ol className="space-y-6">
              <AnimatePresence initial={false}>
                {messages.map((m) => (
                  <motion.li
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    {m.role === "user" ? (
                      <div className="flex justify-end gap-3">
                        <div className="max-w-[85%] rounded-xl rounded-tr-sm bg-primary/10 px-3.5 py-2 text-sm text-heading ring-1 ring-primary/10">
                          {m.text}
                        </div>
                        <UserAvatar person={me ?? currentUser} className="mt-0.5 max-sm:hidden" />
                      </div>
                    ) : (
                      <AssistantMessage
                        m={m}
                        reveal={reveal[m.id]}
                        live={live}
                        onRetry={() => onRetry(m.id)}
                        onAction={(a) => onAction(m.id, a)}
                      />
                    )}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          )}
        </div>
      </div>

      {/* Composer */}
      <div
        className={cn(
          "shrink-0 px-3 pb-3 md:px-6 md:pb-4 keyboard:pb-2",
          variant === "full" && "md:pb-5",
        )}
      >
        <div className="mx-auto w-full max-w-3xl">
          {!empty && suggestions.length > 0 && !busy && (
            <div className="mb-2 flex gap-1.5 overflow-x-auto scrollbar-none">
              {suggestions.slice(0, 3).map((s) => (
                <button
                  key={s}
                  onClick={() => submit(s)}
                  className="shrink-0 rounded-full bg-card/80 px-3 py-1 text-xs text-muted-foreground ring-1 ring-border hover:bg-card hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="glass-strong elev-2 rounded-xl p-2 transition-shadow focus-within:ring-3 focus-within:ring-ring/25"
          >
            <textarea
              ref={textarea}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              rows={1}
              placeholder={`Ask about ${scope.kind === "workspace" ? "your business" : scope.label}…`}
              aria-label="Message Managely AI"
              className="field-sizing-content max-h-40 min-h-10 w-full resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
            />
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                aria-label="Attach file"
                onClick={() => filePicker.current?.click()}
              >
                <Paperclip />
              </Button>
              <input
                ref={filePicker}
                type="file"
                multiple
                accept={ALLOWED_DOCUMENT_TYPES.join(",")}
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => attach(e.target.files)}
              />
              {contextSlot && <div className="min-w-0 md:hidden">{contextSlot}</div>}
              <ContextIndicator scope={scope} className={cn("max-sm:hidden", contextSlot && "max-md:hidden")} />
              <span className="flex-1" />
              <span className="flex items-center gap-1 text-[0.7rem] whitespace-nowrap text-subtle max-xl:hidden">
                <Kbd>Enter</Kbd> send · <Kbd>Shift</Kbd>+<Kbd>Enter</Kbd> new
                line
              </span>
              {busy ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onStop}
                  aria-label="Stop generating"
                >
                  <Square className="size-3 fill-current" /> Stop
                </Button>
              ) : (
                <Button
                  type="submit"
                  size="icon-sm"
                  disabled={!input.trim()}
                  aria-label="Send message"
                >
                  <ArrowUp />
                </Button>
              )}
            </div>
          </form>
          <p className="mt-1.5 text-center text-[0.68rem] text-subtle keyboard:hidden">
            AI can make mistakes. Proposed actions always need your approval.
          </p>
        </div>
      </div>
    </div>
  );
};
