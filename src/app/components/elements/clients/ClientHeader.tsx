"use client";

import { useState, useTransition } from "react";
import { useRouter } from "@/app/components/shell/AppLink";
import {
  Brain,
  Ellipsis,
  FolderPlus,
  Globe,
  PencilLine,
  UserPlus,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { ClientLogo } from "@/app/components/generalUIcomp/ClientLogo";
import {
  ClientStatusChip,
  HealthChip,
} from "@/app/components/generalUIcomp/Chips";
import { UserAvatar } from "@/app/components/generalUIcomp/UserAvatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/components/ui/alert-dialog";
import { notify } from "@/lib/notify";
import { archiveClientAction } from "@/app/components/demo/actions";
import type { Client } from "@/types";
import { PortalInviteDialog } from "./PortalInviteDialog";

type Props = {
  client: Client;
  onEdit: () => void;
  onNewProject: () => void;
  onAskAI: () => void;
};

/** Client workspace header (§14.3) */
export const ClientHeader = ({
  client: c,
  onEdit,
  onNewProject,
  onAskAI,
}: Props) => {
  const router = useRouter();
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [archiving, startArchive] = useTransition();

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify.success("Link copied");
    } catch {
      notify.error("Couldn't copy the link");
    }
  };

  const archive = () =>
    startArchive(async () => {
      const res = await archiveClientAction(c.id);
      if (res && "error" in res) {
        notify.error("Couldn't archive client", { description: res.error });
        return;
      }
      setConfirmArchive(false);
      notify.success(`${c.name} archived`, {
        description: "Status set to inactive. Its data is kept.",
      });
      // revalidatePath covers the list; refresh this page's server data too
      router.refresh();
    });

  return (
    <>
      <div className="mg-hero relative isolate flex flex-col gap-4 overflow-hidden rounded-2xl px-5 py-5 sm:px-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <ClientLogo client={c} size="lg" className="shadow-[0_0_0_3px_var(--card),0_6px_16px_-6px_var(--area)]" />
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-xl font-semibold tracking-tight text-heading md:text-[1.45rem]">
                {c.name}
              </h1>
              <ClientStatusChip status={c.status} />
              <HealthChip health={c.health} />
            </div>
            <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Website</dt>
                <Globe className="size-3.5" aria-hidden />
                <dd>
                  <a
                    href={`https://${c.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-primary hover:underline"
                  >
                    {c.website}
                  </a>
                </dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt>Primary contact</dt>
                <dd className="text-foreground">
                  {c.primaryContact?.name ?? "Not set"}
                </dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt>Account manager</dt>
                {c.accountManager ? (
                  <dd className="flex items-center gap-1.5 text-foreground">
                    <UserAvatar person={c.accountManager} className="size-5" />{" "}
                    {c.accountManager.name}
                  </dd>
                ) : (
                  <dd>Unassigned</dd>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Industry</dt>
                <dd>
                  {c.industry} · {c.size} employees
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="outline" onClick={onEdit}>
            <PencilLine /> Edit
          </Button>
          <Button variant="outline" onClick={() => setInviting(true)}>
            <UserPlus /> Invite to portal
          </Button>
          <Button
            variant="outline"
            onClick={onAskAI}
            className="border-ai/40 text-foreground hover:bg-ai/10"
          >
            <Brain className="text-ai" /> Ask AI
          </Button>
          <Button onClick={onNewProject}>
            <FolderPlus /> New project
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="More client actions"
                >
                  <Ellipsis />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onClick={copyLink}>
                Copy client link
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => notify.info("Export started")}>
                Export client data
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                disabled={c.status === "inactive"}
                onClick={() => setConfirmArchive(true)}
              >
                {c.status === "inactive"
                  ? "Already archived"
                  : "Archive client…"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AlertDialog
        open={confirmArchive}
        onOpenChange={(o) => !archiving && setConfirmArchive(o)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive {c.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              The client is marked inactive and hidden from active views.
              Projects, tasks and documents are kept, and you can reactivate it
              later by editing its status.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={archiving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              disabled={archiving}
              onClick={(e) => {
                e.preventDefault();
                archive();
              }}
            >
              {archiving ? "Archiving…" : "Archive client"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <PortalInviteDialog client={c} open={inviting} onOpenChange={setInviting} />
    </>
  );
};
