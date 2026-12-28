import { AIScopeKind } from "@/app/generated/prisma/enums"
import "server-only"
import { requireMembershipOrNull } from "../auth/session"
import prisma from "@/lib/prisma"

export const INSTRUCTIONS = `You are Managely AI, an assistant inside a project-management app.
Answer only from tool results. If tools return nothing relevant, say so; never invent records.
Use list_members to turn a person's name into an id before filtering by assignee. 
If a name matches several people, ask which one.
Keep answers short; use markdown tables for lists of 4+ items.
For questions about what a document says, call search_documents. Answer only from the excerpts it returns and name the document and page.
`

export async function scopeLine(kind: AIScopeKind | null, id: string | null): Promise<string> {
    const today = new Date().toISOString().slice(0, 10)
    const label = await getScopeLabel(kind, id)
    return label ? `Today is ${today}. The user is viewing ${label}. Prefer this scope unless they ask about something else. ` 
    : `Today is ${today}. The user is in the workspace overview.`

}

export async function getScopeLabel(kind: AIScopeKind | null, id: string | null): Promise<string | null> {
    if (!kind || !id || kind === "workspace") return null
    const m = await requireMembershipOrNull()
    if (!m) return null

    const where = { id, orgId: m.activeOrgId }
    const select = { name: true } as const
    
    let row: { name: string } | null = null
    switch(kind) {
        case "project": 
            row = await prisma.project.findFirst({ where, select })
            break
        case "client":
            row = await prisma.client.findFirst({ where, select })
            break
        case "document":
            row = await prisma.documentItem.findFirst({ where, select })
            break
        }
    return row ? `${kind} "${row.name}" (id ${id})` : null
}