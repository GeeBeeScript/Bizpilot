import "server-only";
import z from "zod";
import { listTasks } from "../dal/tasks";
import { listMembers } from "../dal/memberships";
import { getProject, listProjects } from "../dal/project";
import { getClient, listClients } from "../dal/clients";
import { ForbiddenError } from "@/lib/error";
import { AIScopeKind, Roles } from "@/app/generated/prisma/enums";
import { assertCan } from "../auth/permissions";
import { searchChunks, type SearchFilter } from "./search";

type ToolDef<S extends z.ZodObject> = {
  name: string;
  description: string;
  input: S;
  // Method syntax (not an arrow property) so tools with different inputs fit in one ToolDef[] list.
  run(args: z.infer<S>, ctx: ToolCtx): Promise<unknown>;
};

/** Built once by the chat route from the session + conversation; never from model arguments */
export type ToolCtx = {
    orgId: string; 
    role: Roles;
    scope: { 
        kind: AIScopeKind | null;
        id: string | null;
     }
}

// getProject/getClient call notFound() on a missing id, which throws. Turn that into null.
async function orNull<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p;
  } catch {
    return null;
  }
}

const listTasksInput = z.object({
  projectId: z.string().nullable(),
  assigneeId: z.string().nullable(),
  overdueOnly: z.boolean().nullable(),
});

const listMembershipsInput = z.object({
    name: z.string().nullable()
})

const listProjectsInput = z.object({
    clientId: z.string().nullable()
})

const getProjectInput = z.object({
    id: z.string()
})

const getClientInput = z.object({
    id: z.string().nullable()
})

const searchDocumentsInput = z.object({
    query: z.string(),
    documentId: z.string().nullable(),
    allDocuments: z.boolean().nullable(),
})


const listTasksTool: ToolDef<typeof listTasksInput> = {
  name: "list_tasks",
  description:
    "List tasks in the workspace. Use for questions about workload, due dates, overdue or someone else's tasks",
  input: listTasksInput,
  run: async ({ projectId, assigneeId, overdueOnly }) => {
    const tasks = await listTasks(
      projectId ?? undefined,
      assigneeId ?? undefined,
    );
    const matching = tasks
      .filter(
        (t) =>
          !overdueOnly ||
          (Date.parse(t.dueDate) < Date.now() && t.status !== "done"),
      )
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    return {
      total: matching.length,
      tasks: matching.slice(0, 25).map((t) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        due: t.dueDate,
        assignee: t.assignee.name,
      })),
    };
  },
};

const listMembersTool: ToolDef<typeof listMembershipsInput> = {
    name: "list_members",
    description: "List members in the workspace. Use for questions about members' activity, tasks, projects and overdue",
    input: listMembershipsInput,
    run: async ({ name }) => {
        const memberships = await listMembers()
        const members = name ? memberships.filter(t => t.name.toLowerCase().includes(name.toLowerCase())) : memberships
        return {
            total: members.length,
            memberships: members.map((m) => ({
                id: m.id,
                name: m.name,
                role: m.role,
            }))
        }
    }
}

const listProjectsTool: ToolDef<typeof listProjectsInput> = {
    name: "list_projects",
    description: "List projects in the workspace, optionally for one client. Use to find a project's id or for questions about project status, health and deadlines.",
    input: listProjectsInput,
    run: async ({ clientId }) => {
        const projects = await listProjects(clientId ?? undefined)
        return {
            total: projects.length,
            projects: projects.slice(0, 25).map((p) => ({
                id: p.id,
                name: p.name,
                client: p.client,
                status: p.status,
                health: p.health,
                due: p.deadline,
            })),
        }
    }
}

const getProjectTool: ToolDef<typeof getProjectInput> = {
    name: "get_project",
    description: "Get a project in the workspace. Use for questions about a particular project, deadlines, budgets, spends and task details",
    input: getProjectInput,
    run: async ({ id }) => {
        const project = await orNull(getProject(id))
        if (!project) return { error: "No project with that id. Use list_projects to find it." }
        const { id: projectId, name, client, status, health, deadline } = project
        return {
            id: projectId,
            name,
            client,
            status,
            health,
            due: deadline,
        }
    }
}

const listClientsorGetClientTool: ToolDef<typeof getClientInput> = {
    name: "list_clients",
    description: "List clients or a single client in the organization. Use for questions about clients, members and client information",
    input: getClientInput,
    run: async ({ id }) => {
        if (id) {
            const client = await orNull(getClient(id))
            if (!client) return { error: "No client with that id. Call list_clients without an id to find it." }
            return {
                id: client.id,
                name: client.name,
                status: client.status,
                health: client.health,
                contacts: client.contacts,
                accountManager: client.accountManager,
                activeProjects: client.activeProjects,
                completedProjects: client.completedProjects,
                openTasks: client.openTasks,
                lastActivity: client.lastActivity,
                contractValue: client.contractValue,
                summary: client.summary,
            }
        }
        // The list is a summary; pass an id for contacts, contract value and the rest.
        const clients = await listClients()
        return {
            total: clients.length,
            clients: clients.slice(0, 25).map((client) => ({
                id: client.id,
                name: client.name,
                status: client.status,
                health: client.health,
                accountManager: client.accountManager,
                activeProjects: client.activeProjects,
                openTasks: client.openTasks,
            })),
        }
    }
}

const searchDocumentsTool: ToolDef<typeof searchDocumentsInput> = {
    name: "search_documents",
    description:
        "Search the text of uploaded PDF and Word documents. Use for any question about what a document says: summaries, requirements, dates, terms. " +
        "Searches the document, project or client the user is viewing unless documentId narrows it or allDocuments widens it to the whole workspace.",
    input: searchDocumentsInput,
    run: async ({ query, documentId, allDocuments }, ctx) => {
        assertCan(ctx.role, "documents:download")
        const { kind, id } = ctx.scope
        // An explicit document wins; otherwise default to the page's scope. orgId always comes from ctx.
        const filter: SearchFilter = documentId
            ? { kind: "document", id: documentId }
            : !allDocuments && id && (kind === "document" || kind === "project" || kind === "client")
              ? { kind, id }
              : null
        const hits = await searchChunks({ orgId: ctx.orgId, query, filter })
        if (hits.length === 0) return { results: [], note: "No indexed document text matched. The file may not be indexed yet." }
        return {
            results: hits.map((h, i) => ({
                n: i + 1,
                documentId: h.documentId,
                document: h.name,
                page: h.page,
                score: Math.round(h.score * 100) / 100,
                excerpt: h.content.slice(0, 1200),
            })),
        }
    },
}

const TOOLS: ToolDef<z.ZodObject>[] = [listTasksTool, listMembersTool, listProjectsTool, getProjectTool, listClientsorGetClientTool, searchDocumentsTool]

/** OpenAI only needs the object schema itself, not the "$schema" draft URL */
const toParameters = (input: z.ZodObject) => {
    const schema = z.toJSONSchema(input) as Record<string, unknown>
    delete schema.$schema
    return schema
}

export const toolSpecs = TOOLS.map(t => ({
    type: "function" as const,
    name: t.name,
    description: t.description,
    parameters: toParameters(t.input),
    strict: true,
}))

export async function runTool(name: string, argsJson: string, ctx: ToolCtx): Promise<string> {
    const tool = TOOLS.find((t) => t.name === name)
    if (!tool) return JSON.stringify({ error: `Unknown tool: ${name}` })
    let raw: unknown
    try {
        raw = JSON.parse(argsJson)
    } catch {
        return JSON.stringify({error: "Arguments were not valid" })
    }

    const parsed = tool.input.safeParse(raw)
    if (!parsed.success) {
        const issue = parsed.error.issues[0]
        const where = issue.path.length ? `${issue.path.join(".")}: ` : ""
        return JSON.stringify({ error: `Invalid arguments - ${where}${issue.message}` })
    }
    try {
        const result = await tool.run(parsed.data, ctx)
        return JSON.stringify(result)
    } catch (error) {
        // An Error serializes to {} and may hold internals: log it, give the model a plain message.
        if (error instanceof ForbiddenError) return JSON.stringify({ error: "The user doesn't have access to that." })
        console.error(`[ai] tool ${name} failed`, error)
        return JSON.stringify({ error: "Lookup failed." })
    }
}
