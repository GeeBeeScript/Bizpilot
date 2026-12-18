"use client";

import { useState, useTransition } from "react";
import { useRouter } from "@/app/components/shell/AppLink";
import {
  Contact as ContactIcon,
  Ellipsis,
  Loader2,
  Mail,
  PencilLine,
  Plus,
  Star,
  UserCheck,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { EmptyState } from "@/app/components/generalUIcomp/States";
import { Button } from "@/app/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { Chip, ExternalBadge } from "@/app/components/generalUIcomp/Chips";
import { ContactFormDrawer } from "@/app/components/elements/clients/ContactFormDrawer";
import { cn } from "@/lib/utils";
import { notify } from "@/lib/notify";
import { setContactActiveAction } from "@/app/components/demo/actions";
import { updateClientAction } from "@/app/components/demo/actions";
import type { Contact } from "@/types";

type ActionResult = { error: string } | object | void | undefined | null;

/** Client organization contacts (§14.3 Contacts tab, §26) */
export const ContactsList = ({
  contacts,
  company,
  clientId,
  primaryContactId,
}: {
  contacts: Contact[];
  company: string;
  clientId: string;
  primaryContactId?: string;
}) => {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  // undefined = closed, null = new contact, Contact = editing
  const [form, setForm] = useState<Contact | null | undefined>(undefined);

  /** Runs a server action for one row, then refreshes this page's data */
  const run = (
    id: string,
    action: () => Promise<ActionResult>,
    success: string,
  ) => {
    setPendingId(id);
    startTransition(async () => {
      const res = await action();
      setPendingId(null);
      if (res && "error" in res) {
        notify.error("Couldn't update contact", { description: res.error });
        return;
      }
      notify.success(success);
      router.refresh();
    });
  };

  const inviteSoon = () =>
    notify.info("Collaborator invites are coming soon", {
      description: "Contacts will be able to join the client portal.",
    });

  const drawer = form !== undefined && (
    <ContactFormDrawer
      key={form?.id ?? "new"}
      open
      onOpenChange={(o) => !o && setForm(undefined)}
      clientId={clientId}
      company={company}
      contact={form ?? undefined}
    />
  );

  if (contacts.length === 0)
    return (
      <div className="surface rounded-xl">
        <EmptyState
          icon={ContactIcon}
          title="No contacts yet"
          description={`Add people from ${company} to invite them as collaborators and keep track of who's who.`}
          action={
            <Button size="sm" onClick={() => setForm(null)}>
              <Plus /> Add contact
            </Button>
          }
        />
        {drawer}
      </div>
    );

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={() => setForm(null)}>
          <Plus /> Add contact
        </Button>
      </div>
      <div className="surface overflow-hidden rounded-xl">
        <ul className="divide-y divide-border">
          {contacts.map((c) => {
            const isPrimary = c.id === primaryContactId;
            const busy = pendingId === c.id;
            return (
              <li
                key={c.id}
                aria-busy={busy}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40",
                  !c.active && "opacity-60",
                )}
              >
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold",
                    c.isCollaborator
                      ? "bg-ai/20 text-heading ring-2 ring-ai/50"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {c.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-heading">
                    {c.name}
                    {isPrimary && <Chip tone="info">Primary</Chip>}
                    {c.isCollaborator && <ExternalBadge company={company} />}
                    {!c.active && <Chip>Inactive</Chip>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {c.title} · {company}
                    {c.isCollaborator && " · External collaborator"}
                  </p>
                </div>
                <a
                  href={`mailto:${c.email}`}
                  className="hidden items-center gap-1.5 text-xs text-muted-foreground hover:text-primary md:flex"
                >
                  <Mail className="size-3.5" /> {c.email}
                </a>
                {!c.isCollaborator && c.active && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={inviteSoon}
                    className="max-sm:hidden"
                  >
                    <UserPlus /> Invite as collaborator
                  </Button>
                )}
                {busy ? (
                  <span className="grid size-7 place-items-center">
                    <Loader2
                      className="size-4 animate-spin text-muted-foreground"
                      aria-label="Saving"
                    />
                  </span>
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Actions for ${c.name}`}
                        >
                          <Ellipsis />
                        </Button>
                      }
                    />
                    <DropdownMenuContent align="end" className="w-52">
                      <DropdownMenuItem onClick={() => setForm(c)}>
                        <PencilLine /> Edit
                      </DropdownMenuItem>
                      {!isPrimary && c.active && (
                        <DropdownMenuItem
                          onClick={() =>
                            run(
                              c.id,
                              () =>
                                updateClientAction(clientId, {
                                  primaryContactId: c.id,
                                }),
                              `${c.name} is now the primary contact`,
                            )
                          }
                        >
                          <Star /> Make primary contact
                        </DropdownMenuItem>
                      )}
                      {!c.isCollaborator && (
                        <DropdownMenuItem onClick={inviteSoon}>
                          <UserPlus /> Invite as collaborator
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      {c.active ? (
                        <DropdownMenuItem
                          variant="destructive"
                          disabled={isPrimary}
                          onClick={() =>
                            run(
                              c.id,
                              () =>
                                setContactActiveAction(c.id, clientId, false),
                              `${c.name} marked inactive`,
                            )
                          }
                        >
                          <UserMinus />
                          {isPrimary
                            ? "Primary can't be inactive"
                            : "Mark inactive"}
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          onClick={() =>
                            run(
                              c.id,
                              () =>
                                setContactActiveAction(c.id, clientId, true),
                              `${c.name} reactivated`,
                            )
                          }
                        >
                          <UserCheck /> Reactivate
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      {drawer}
    </div>
  );
};
