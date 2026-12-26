import { Roles } from "@/app/generated/prisma/enums"
import { ForbiddenError } from "@/lib/error"

const matrix = {
    "client:create": ["owner", "admin", "manager"],
    "project:create": ["owner", "admin", "manager"],
    "project:update": ["owner", "admin", "manager"],
    "dashboard:view": ["owner", "admin", "manager", "member"],
    "task:create": ["owner", "admin", "manager", "member"],
    "task:edit": ["owner", "admin", "manager", "member"],
    "task:delete": ["owner", "admin", "manager"],
    "documents:upload": ["owner", "admin", "manager", "member"],
    "documents:download": ["owner", "admin", "manager", "member"],
    "documents:delete": ["owner", "admin", "manager"],
    "client:invite": ["owner", "admin", "manager"],
    "automations:manage": ["owner", "admin"],
    "report:view": ["owner", "admin", "manager"],
    "aiaction:approve": ["owner", "admin", "manager", "member"],
    "aiconversation:manage": ["owner", "admin", "manager", "member"],
    "member:manage": ["owner", "admin"],
    "role:manage": ["owner", "admin"],
    "billing:manage": ["owner"],
    "subscription:manage": ["owner"],
    "milestone:create": ["owner", "admin", "manager"],
    "organization:delete": ["owner"]
} as const satisfies Record<string, readonly Roles[]>

export type Action = keyof typeof matrix

export const can = (role: Roles, action: Action): boolean => {
    return ( 
        (matrix[action] as readonly Roles[])?.includes(role) ?? false
    )
}

export const assertCan = (role: Roles, action: Action) => {
    if (!can(role, action)) throw new ForbiddenError("You are not allowed")
}