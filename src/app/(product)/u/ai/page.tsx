import AIAssistantComp from "@/app/components/pagecomponents/AIAssistantComp";
import { listAIConversations } from "@/server/dal/ai-conversation";
import { listClients } from "@/server/dal/clients";
import { listProjectOptions } from "@/server/dal/project";
import { getViewer } from "@/server/dal/viewer";
import type { AIConversation, AIScope } from "@/types";

export const metadata = { title: "AI Assistant" };

const AIPage = async ({ searchParams }: PageProps<"/u/ai">) => {
  const { q } = await searchParams;
  const [viewer, rows, clients, projects] = await Promise.all([
    getViewer(),
    listAIConversations(),
    listClients(),
    listProjectOptions(),
  ]);

  // What the assistant can be pointed at: the whole workspace, a client or a project
  const scopes: AIScope[] = [
    { kind: "workspace", label: `All of ${viewer.activeOrg.name}` },
    ...clients.map((c) => ({ kind: "client" as const, id: c.id, label: c.name })),
    ...projects.map((p) => ({ kind: "project" as const, id: p.id, label: `${p.client.name} / ${p.name}` })),
  ];

  const conversations: AIConversation[] = rows.map((r) => {
    const scope = r.scopeKind && r.scopeKind !== "workspace" ? scopes.find((s) => s.kind === r.scopeKind && s.id === r.scopeId) : undefined;
    return {
      id: r.id,
      title: r.title,
      updatedAt: r.updatedAt.toISOString(),
      // a document scope (or a deleted record) has no picker entry; still show its kind
      scope: scope ?? (r.scopeKind && r.scopeKind !== "workspace" ? { kind: r.scopeKind, id: r.scopeId ?? undefined, label: r.scopeKind } : undefined),
    };
  });

  return (
    <AIAssistantComp
      conversations={conversations}
      initialPrompt={typeof q === "string" ? q : undefined}
      live={{ scopes, me: viewer.user }}
    />
  );
};

export default AIPage;
