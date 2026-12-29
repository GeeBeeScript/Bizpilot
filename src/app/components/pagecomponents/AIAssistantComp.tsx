"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, PanelRight, SquarePen, Target } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { Drawer, DrawerContent, DrawerTitle } from "@/app/components/ui/drawer";
import { AIChat } from "@/app/components/elements/ai/AIChat";
import { AIContextPanel } from "@/app/components/elements/ai/AIContextPanel";
import { ConversationHistory } from "@/app/components/elements/ai/ConversationHistory";
import { useAIConversation } from "@/app/components/elements/ai/useAIConversation";
import { mockRespond, workspaceSuggestions } from "@/lib/mock/ai";
import { minutesAgo } from "@/lib/date";
import { notify } from "@/lib/notify";
import { cn } from "@/lib/utils";
import {
  createAIConversationAction,
  deleteAIConversationAction,
  loadAIConversationAction,
  renameAIConversationAction,
} from "@/actions/ai-actions";
import type { AIConversation, AIMessage, AIScope, Person } from "@/types";

const demoScopes: AIScope[] = [
  { kind: "workspace", label: "All of The Cornucopia" },
  { kind: "client", label: "Harborview Insurance" },
  { kind: "client", label: "Brightline Retail" },
  { kind: "project", label: "Harborview Insurance / Customer Portal" },
  { kind: "document", label: "Security Requirements.pdf" },
];

/** Prebuilt demo thread for the first history item */
const demoThread = (): AIMessage[] => {
  const r = mockRespond("What is blocking this project?", demoScopes[3]);
  return [
    {
      id: "d-u1",
      role: "user",
      text: "What is blocking the Customer Portal?",
      createdAt: minutesAgo(15),
    },
    {
      id: "d-a1",
      role: "assistant",
      status: "done",
      blocks: r.blocks,
      citations: r.citations,
      createdAt: minutesAgo(14),
    },
  ];
};

type Props = {
  conversations: AIConversation[];
  initialPrompt?: string;
  /** Real data: replies stream from /api/chat and conversations are saved. Omit for the demo. */
  live?: { scopes: AIScope[]; me: Person };
};

/** Two-line "history" glyph (one full line, one shorter), as in ChatGPT / Claude */
const HistoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
    <path d="M4 9h16M4 15h10" />
  </svg>
);

const sameScope = (a?: AIScope, b?: AIScope) =>
  !!a && !!b && a.kind === b.kind && (a.id ? a.id === b.id : a.label === b.label);

/** AI Assistant (§13): history | chat | context/actions; side columns become drawers on smaller screens */
const AIAssistantComp = ({ conversations: initial, initialPrompt, live }: Props) => {
  const scopes = live?.scopes ?? demoScopes;
  const [conversations, setConversations] = useState(initial);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [scope, setScope] = useState<AIScope>(scopes[0]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const sentInitial = useRef(false);

  // The hook calls this on the first message of a new conversation (live only)
  const activeRef = useRef<string | null>(null);
  const scopeRef = useRef(scope);
  useEffect(() => {
    activeRef.current = activeId;
    scopeRef.current = scope;
  });
  const getConversationId = async (firstMessage: string) => {
    if (activeRef.current) return activeRef.current;
    const sc = scopeRef.current;
    const res = await createAIConversationAction({
      firstMessage,
      scopeKind: sc.kind === "workspace" ? undefined : sc.kind,
      scopeId: sc.kind === "workspace" ? undefined : sc.id,
    });
    if ("error" in res) {
      notify.error(res.error ?? "Couldn't start the conversation");
      return null;
    }
    activeRef.current = res.id;
    setActiveId(res.id);
    setConversations((l) => [
      { id: res.id, title: res.title, updatedAt: res.updatedAt, scope: sc.kind === "workspace" ? undefined : sc },
      ...l,
    ]);
    return res.id;
  };

  const chat = useAIConversation(scope, [], live ? { getConversationId } : undefined);

  const select = async (id: string) => {
    chat.stop();
    setActiveId(id);
    setHistoryOpen(false);
    const c = conversations.find((x) => x.id === id);
    setScope(
      c?.scope
        ? (scopes.find((s) => sameScope(s, c.scope) || s.label.includes(c.scope!.label)) ?? { ...c.scope })
        : scopes[0],
    );
    if (!live) return chat.setMessages(id === "cv1" ? demoThread() : []);

    chat.setMessages([]);
    setLoading(true);
    const res = await loadAIConversationAction(id);
    setLoading(false);
    // Ignore the result if another conversation was picked meanwhile
    if (activeRef.current !== id) return;
    if ("error" in res) return notify.error(res.error);
    chat.setMessages(res.messages);
  };

  const newChat = (nextScope?: AIScope) => {
    chat.stop();
    setActiveId(null);
    activeRef.current = null;
    setHistoryOpen(false);
    chat.setMessages([]);
    if (nextScope) setScope(nextScope);
  };

  const send = (text: string) => {
    if (!live && !activeId) {
      const id = `cv-${Date.now()}`;
      setConversations((l) => [
        {
          id,
          title: text.length > 48 ? `${text.slice(0, 48)}…` : text,
          updatedAt: new Date().toISOString(),
          scope: scope.kind === "workspace" ? undefined : scope,
        },
        ...l,
      ]);
      setActiveId(id);
    }
    chat.send(text);
  };

  /** A saved conversation keeps its context, so picking another one starts a new conversation */
  const changeScope = (next: AIScope) => {
    if (live && activeId && !sameScope(next, scope)) {
      newChat(next);
      notify.info(`New conversation about ${next.label}`);
      return;
    }
    setScope(next);
  };

  const rename = async (c: AIConversation, title: string) => {
    const prev = conversations;
    setConversations((l) => l.map((x) => (x.id === c.id ? { ...x, title } : x)));
    const res = await renameAIConversationAction(c.id, title);
    if ("error" in res) {
      setConversations(prev);
      notify.error(res.error ?? "Couldn't rename the conversation");
    }
  };

  const remove = async (c: AIConversation) => {
    const prev = conversations;
    setConversations((l) => l.filter((x) => x.id !== c.id));
    if (activeId === c.id) newChat();
    const res = await deleteAIConversationAction(c.id);
    if ("error" in res) {
      setConversations(prev);
      notify.error(res.error ?? "Couldn't delete the conversation");
    } else {
      notify.success(`Deleted “${c.title}”`);
    }
  };

  // ?q= from "Ask AI follow-up" elsewhere in the app
  useEffect(() => {
    if (initialPrompt && !sentInitial.current) {
      sentInitial.current = true;
      send(initialPrompt);
    }
  });

  const scopePicker = (compact: boolean) => (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          compact ? (
            // Phones: a chip inside the composer, so the header keeps room for the title
            <button
              type="button"
              className="inline-flex h-8 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-primary/8 px-2.5 text-xs text-foreground ring-1 ring-primary/15 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              aria-label={`Context: ${scope.label}. Change`}
            >
              <Target className="size-3.5 shrink-0 text-primary dark:text-info" aria-hidden />
              <span className="truncate font-medium">{scope.label}</span>
              <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            </button>
          ) : (
            <Button variant="outline" size="sm" className="max-w-64 bg-card/70">
              <span className="text-muted-foreground">Context:</span>{" "}
              <span className="truncate">{scope.label}</span>{" "}
              <ChevronDown className="text-muted-foreground" />
            </Button>
          )
        }
      />
      <DropdownMenuContent align={compact ? "start" : "end"} side={compact ? "top" : "bottom"} className="max-h-96 w-72 max-w-[calc(100vw-2rem)] overflow-y-auto scrollbar-thin">
        <DropdownMenuGroup>
          <DropdownMenuLabel>What should the AI use?</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={`${scope.kind}:${scope.id ?? scope.label}`}
          onValueChange={(v) =>
            changeScope(scopes.find((s) => `${s.kind}:${s.id ?? s.label}` === v) ?? scopes[0])
          }
        >
          {scopes.map((s) => (
            <DropdownMenuRadioItem key={`${s.kind}:${s.id ?? s.label}`} value={`${s.kind}:${s.id ?? s.label}`}>
              <span className="flex flex-col">
                <span>{s.label}</span>
                <span className="text-[0.68rem] text-muted-foreground capitalize">
                  {s.kind}
                </span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const title =
    conversations.find((c) => c.id === activeId)?.title ?? "New conversation";
  const history = (
    <ConversationHistory
      conversations={conversations}
      activeId={activeId}
      onSelect={(id) => void select(id)}
      onNew={() => newChat()}
      onChange={setConversations}
      onRename={live ? (c, t) => void rename(c, t) : undefined}
      onDelete={live ? (c) => void remove(c) : undefined}
      archivable={!live}
    />
  );
  const context = (
    <AIContextPanel
      scope={scope}
      messages={chat.messages}
      suggestions={workspaceSuggestions.slice(0, 4)}
      onAsk={send}
    />
  );

  return (
    <div className="flex h-[calc(var(--app-h,100dvh)-var(--topbar-h))] min-h-0 max-md:h-[calc(var(--app-h,100dvh)-var(--topbar-h)-4rem)] max-md:keyboard:h-[calc(var(--app-h,100dvh)-var(--topbar-h))]">
      {/* History — solid-ish column */}
      <aside className="hidden w-72 shrink-0 border-r border-border bg-card/55 backdrop-blur-sm lg:block">
        {history}
      </aside>

      {/* Chat */}
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center gap-1.5 border-b border-border/70 px-3 py-2 md:gap-2 md:px-4 md:py-2.5">
          <Button
            variant="ghost"
            size="icon-sm"
            className="-ml-1.5 text-muted-foreground lg:hidden"
            onClick={() => setHistoryOpen(true)}
            aria-label="Conversation history"
          >
            <HistoryIcon />
          </Button>
          <h1 className="min-w-0 flex-1 truncate font-heading text-sm font-semibold text-heading">
            {title}
          </h1>
          <div className="max-md:hidden">{scopePicker(false)}</div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground lg:hidden"
            onClick={() => newChat()}
            aria-label="New conversation"
          >
            <SquarePen />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="-mr-1.5 text-muted-foreground xl:hidden"
            onClick={() => setContextOpen(true)}
            aria-label="Context and actions"
          >
            <PanelRight />
          </Button>
        </header>
        <AIChat
          scope={scope}
          suggestions={workspaceSuggestions}
          messages={chat.messages}
          reveal={chat.reveal}
          busy={chat.busy}
          onSend={send}
          onRetry={chat.retry}
          onStop={chat.stop}
          onAction={chat.updateAction}
          live={!!live}
          me={live?.me}
          contextSlot={scopePicker(true)}
          className={cn("min-h-0 flex-1", loading && "opacity-60")}
        />
      </section>

      {/* Context — glass on a dot-grid canvas */}
      <aside className="glass dot-grid hidden w-80 shrink-0 overflow-y-auto scrollbar-thin xl:block">
        {context}
      </aside>

      <Drawer
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        swipeDirection="left"
      >
        <DrawerContent className="bg-card elev-4 [--drawer-content-width:20rem] data-[swipe-direction=left]:rounded-r-xl">
          <DrawerTitle className="sr-only">Conversation history</DrawerTitle>
          {history}
        </DrawerContent>
      </Drawer>
      <Drawer
        open={contextOpen}
        onOpenChange={setContextOpen}
        swipeDirection="right"
      >
        <DrawerContent className="glass-strong elev-4 overflow-y-auto [--drawer-content-width:22rem] data-[swipe-direction=right]:rounded-l-xl">
          <DrawerTitle className="sr-only">Context and actions</DrawerTitle>
          {context}
        </DrawerContent>
      </Drawer>
    </div>
  );
};

export default AIAssistantComp;
