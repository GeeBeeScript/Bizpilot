"use client";

import { useRef } from "react";
import { createAIConversationAction } from "@/actions/ai-actions";
import { useProductBase } from "@/app/components/shell/AppLink";
import { useViewer } from "@/context/viewerContext";
import { notify } from "@/lib/notify";
import { cn } from "@/lib/utils";
import type { AIScope } from "@/types";
import { AIChat } from "./AIChat";
import { useAIConversation } from "./useAIConversation";

/**
 * AI tab inside a client / project / document workspace — inherits that context (§14.3 AI tab, §36).
 * In the real app (scope has an id) it streams from /api/chat and saves a conversation scoped to the
 * record on the first message; it then appears in the AI Assistant's history. The demo uses the mock.
 */
export const ScopedAIChat = ({
  scope,
  suggestions,
  className,
}: {
  scope: AIScope;
  suggestions: string[];
  /** Overrides the default workspace-tab height */
  className?: string;
}) => {
  const live = useProductBase() === "" && !!scope.id;
  const viewer = useViewer();
  const conversationId = useRef<string | null>(null);

  const getConversationId = async (firstMessage: string) => {
    if (conversationId.current) return conversationId.current;
    const res = await createAIConversationAction({ firstMessage, scopeKind: scope.kind, scopeId: scope.id });
    if ("error" in res) {
      notify.error(res.error ?? "Couldn't start the conversation");
      return null;
    }
    conversationId.current = res.id;
    return res.id;
  };

  const c = useAIConversation(scope, [], live ? { getConversationId } : undefined);
  return (
    <div
      className={cn(
        "glass dot-grid flex h-[calc(100dvh-var(--topbar-h)-14rem)] min-h-[32rem] flex-col overflow-hidden rounded-xl",
        className,
      )}
    >
      <AIChat
        variant="embedded"
        scope={scope}
        suggestions={suggestions}
        messages={c.messages}
        reveal={c.reveal}
        busy={c.busy}
        onSend={c.send}
        onRetry={c.retry}
        onStop={c.stop}
        onAction={c.updateAction}
        live={live}
        me={live ? viewer.user : undefined}
        className="h-full"
      />
    </div>
  );
};
