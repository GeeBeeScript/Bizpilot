"use client";

import { useState, useTransition } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { createPortalInviteAction } from "@/app/components/demo/actions";
import { notify } from "@/lib/notify";
import type { Client } from "@/types";

/** Invite one of the client's contacts to their portal; shows the link once (only its hash is stored) */
export const PortalInviteDialog = ({
  client,
  open,
  onOpenChange,
}: {
  client: Client;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const [email, setEmail] = useState(client.primaryContact?.email ?? "");
  const [link, setLink] = useState<{ url: string; emailed: boolean } | null>(null);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) {
      setLink(null);
      setError(undefined);
    }
  };

  const send = () =>
    start(async () => {
      setError(undefined);
      const res = await createPortalInviteAction({ email, clientId: client.id });
      if (!res || "error" in res) return setError(res?.error ?? "Couldn't create the invitation");
      if ("demo" in res) return;
      setLink({ url: `${window.location.origin}${res.path}`, emailed: res.emailed });
    });

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite to the {client.name} portal</DialogTitle>
          <DialogDescription>
            They&apos;ll see only the projects you share with {client.name} and documents marked client
            visible.
          </DialogDescription>
        </DialogHeader>

        {link ? (
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              {link.emailed ? `Invitation emailed to ${email}.` : "The email couldn't be sent."} You can also
              share this link. It works once and expires in 7 days.
            </p>
            <div className="flex gap-2">
              <Input readOnly value={link.url} onFocus={(e) => e.currentTarget.select()} />
              <Button
                variant="outline"
                size="icon"
                aria-label="Copy link"
                onClick={() =>
                  navigator.clipboard
                    .writeText(link.url)
                    .then(() => notify.success("Link copied"))
                    .catch(() => notify.error("Couldn't copy the link"))
                }
              >
                <Copy />
              </Button>
            </div>
          </div>
        ) : (
          <form
            id="portal-invite"
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <label htmlFor="portal-invite-email" className="text-sm font-medium text-heading">
              Contact email
            </label>
            <Input
              id="portal-invite-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
            />
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </form>
        )}

        <DialogFooter>
          {link ? (
            <Button onClick={() => close(false)}>Done</Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button type="submit" form="portal-invite" disabled={pending || !email}>
                {pending ? "Sending…" : "Send invitation"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
