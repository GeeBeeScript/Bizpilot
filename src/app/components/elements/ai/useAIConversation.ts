"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { blocksToText, mockRespond } from "@/lib/mock/ai";
import type { AIMessage, AIProposedAction, AIScope } from "@/types";

const THINK_MS = 2200;

/** Live mode: talk to /api/chat. `getConversationId` creates the conversation on the first message. */
export type LiveOptions = {
  getConversationId: (firstMessage: string) => Promise<string | null>;
};

/** Status line for each tool the model calls (server sends {type:"tool", name}) */
const TOOL_LABELS: Record<string, string> = {
  list_tasks: "Looking at tasks…",
  list_members: "Checking the team…",
  list_projects: "Looking at projects…",
  get_project: "Reading the project…",
  list_clients: "Looking at clients…",
};

type StreamEvent =
  | { type: "text"; delta: string }
  | { type: "tool"; name: string }
  | { type: "done"; messageId: string | null }
  | { type: "error"; message?: string };
const CHARS_PER_TICK = 7;
const TICK_MS = 28;

/**
 * Conversation state: thinking → streaming → done/error/stopped.
 * Without `live` it simulates replies with `mockRespond` (demo); with `live` it streams
 * newline-delimited JSON from /api/chat. The statuses map 1:1 to the UI states in §39.
 */
export function useAIConversation(scope: AIScope, initial: AIMessage[] = [], live?: LiveOptions) {
  const [messages, setMessages] = useState<AIMessage[]>(initial);
  const [reveal, setReveal] = useState<Record<string, number>>({});
  const prompts = useRef<Record<string, string>>({});
  const ticks = useRef<ReturnType<typeof setTimeout>[]>([]);
  const scopeRef = useRef(scope);
  const liveRef = useRef(live);
  const aborts = useRef<Record<string, AbortController>>({});
  useEffect(() => {
    scopeRef.current = scope;
    liveRef.current = live;
  });

  const patch = (id: string, p: Partial<AIMessage> | ((m: AIMessage) => Partial<AIMessage>)) =>
    setMessages((l) => l.map((m) => (m.id === id ? { ...m, ...(typeof p === "function" ? p(m) : p) } : m)));

  /** Stream one reply from /api/chat into the assistant message `aid` */
  const runLive = useCallback(async (aid: string, prompt: string) => {
    const opts = liveRef.current;
    if (!opts) return;
    const controller = new AbortController();
    aborts.current[aid] = controller;
    const fail = () => patch(aid, { status: "error", activity: undefined });
    try {
      const conversationId = await opts.getConversationId(prompt);
      if (!conversationId) return fail();
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, text: prompt }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) return fail();

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let ended = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        // A chunk can end mid-line: keep the unfinished tail for the next read
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const ev = JSON.parse(line) as StreamEvent;
          if (ev.type === "text") {
            patch(aid, (m) => ({ status: "streaming", activity: undefined, text: (m.text ?? "") + ev.delta }));
          } else if (ev.type === "tool") {
            patch(aid, { activity: TOOL_LABELS[ev.name] ?? "Looking it up…" });
          } else if (ev.type === "done") {
            ended = true;
            patch(aid, { status: "done", activity: undefined });
          } else if (ev.type === "error") {
            ended = true;
            fail();
          }
        }
      }
      // The connection closed without a done/error line
      if (!ended) fail();
    } catch {
      // Stop aborts the fetch; stop() has already marked the message
      if (!controller.signal.aborted) fail();
    } finally {
      delete aborts.current[aid];
    }
  }, []);

  const clearTicks = () => {
    ticks.current.forEach(clearTimeout);
    ticks.current = [];
  };

  // Stop streaming when the conversation unmounts
  useEffect(
    () => () => {
      clearTicks();
      Object.values(aborts.current).forEach((c) => c.abort());
    },
    [],
  );

  // Any message in "thinking" gets a response scheduled. Driven by state (not by the send call)
  // so it's resilient to effect re-runs; the cleanup only cancels pending "thinking" timers.
  const thinkingKey = messages.filter((m) => m.status === "thinking").map((m) => m.id).join(",");
  useEffect(() => {
    if (!thinkingKey || liveRef.current) return;
    const timers = thinkingKey.split(",").map((id) =>
      setTimeout(() => {
        try {
          const res = mockRespond(prompts.current[id] ?? "", scopeRef.current);
          const total = blocksToText(res.blocks).length;
          patch(id, { status: "streaming", blocks: res.blocks, citations: res.citations });
          let n = 0;
          const tick = () => {
            n += CHARS_PER_TICK;
            setReveal((r) => ({ ...r, [id]: n }));
            if (n < total) ticks.current.push(setTimeout(tick, TICK_MS));
            else patch(id, { status: "done" });
          };
          tick();
        } catch {
          patch(id, { status: "error" });
        }
      }, THINK_MS),
    );
    return () => timers.forEach(clearTimeout);
  }, [thinkingKey]);

  const send = useCallback((text: string) => {
    const prompt = text.trim();
    if (!prompt) return;
    const now = new Date().toISOString();
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const aid = `a-${stamp}`;
    prompts.current[aid] = prompt;
    setMessages((l) => [
      ...l,
      { id: `u-${stamp}`, role: "user", text: prompt, createdAt: now },
      { id: aid, role: "assistant", status: "thinking", createdAt: now },
    ]);
    if (liveRef.current) void runLive(aid, prompt);
  }, [runLive]);

  /** Retry keeps the original prompt and earlier messages (§13.8) */
  const retry = useCallback(
    (assistantId: string) => {
      const idx = messages.findIndex((m) => m.id === assistantId);
      const prompt = prompts.current[assistantId] ?? messages.slice(0, idx).reverse().find((m) => m.role === "user")?.text;
      if (!prompt) return;
      if (liveRef.current) {
        // Re-asks the same question; the server saves it as a new turn
        prompts.current[assistantId] = prompt;
        patch(assistantId, { status: "thinking", text: undefined, activity: undefined });
        void runLive(assistantId, prompt);
        return;
      }
      // The demo failure trigger ("fail" in the prompt) succeeds on retry
      prompts.current[assistantId] = prompt.replace(/fail/gi, "");
      setReveal((r) => ({ ...r, [assistantId]: 0 }));
      patch(assistantId, { status: "thinking", blocks: undefined, citations: undefined });
    },
    [messages, runLive],
  );

  const stop = useCallback(() => {
    clearTicks();
    // Live: aborting the fetch aborts the server's OpenAI call too (req.signal); it saves the partial reply
    Object.values(aborts.current).forEach((c) => c.abort());
    setMessages((l) =>
      l.map((m) =>
        m.status === "thinking"
          ? { ...m, status: "stopped", blocks: [], activity: undefined }
          : m.status === "streaming"
            ? { ...m, status: "stopped", activity: undefined }
            : m,
      ),
    );
  }, []);

  const updateAction = useCallback((messageId: string, action: AIProposedAction) => {
    setMessages((l) =>
      l.map((m) =>
        m.id === messageId
          ? { ...m, blocks: m.blocks?.map((b) => (b.type === "action" && b.action.id === action.id ? { ...b, action } : b)) }
          : m,
      ),
    );
  }, []);

  const busy = messages.some((m) => m.status === "thinking" || m.status === "streaming");

  return { messages, setMessages, reveal, send, retry, stop, busy, updateAction };
}
