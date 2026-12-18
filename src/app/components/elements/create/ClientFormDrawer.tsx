"use client";

import { useState, useTransition } from "react";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/app/components/ui/native-select";
import { Button } from "@/app/components/ui/button";
import {
  Field,
  PanelSection,
  SidePanel,
} from "@/app/components/generalUIcomp/SidePanel";
import { LoadingButton } from "@/app/components/generalUIcomp/LoadingButton";
import { notify } from "@/lib/notify";
import { useViewer } from "@/context/viewerContext";
import {
  createClientAction,
  updateClientAction,
} from "@/app/components/demo/actions";
import type { Client, Person } from "@/types";

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** Edit mode when provided */
  client?: Client;
  /** Called after the server confirms the save */
  onSave?: () => void;
};

const emailOk = (v: string) => !v || /^\S+@\S+\.\S+$/.test(v);

/** Empty inputs become undefined so optional server fields stay unset */
const text = (fd: FormData, key: string) => {
  const v = String(fd.get(key) ?? "").trim();
  return v || undefined;
};

/** Maps the form to the shape the client actions validate */
const toPayload = (fd: FormData, client?: Client) => {
  // Editing: an emptied optional field must reach Prisma as null to clear it
  // (undefined means "leave unchanged"). Creating: undefined is enough.
  const clearable = (key: string) =>
    text(fd, key) ?? (client ? null : undefined);
  const contractValue = Number(
    String(fd.get("contractValue") ?? "").replace(/[^\d.]/g, ""),
  );
  const contact = {
    name: text(fd, "contactName"),
    title: text(fd, "contactTitle"),
    email: text(fd, "contactEmail"),
    phone: text(fd, "contactPhone"),
  };
  return {
    name: text(fd, "name"),
    website: clearable("website"),
    industry: text(fd, "industry"),
    size: text(fd, "size"),
    phone: clearable("phone"),
    address: clearable("address"),
    tone: client?.tone ?? "blue",
    status: text(fd, "status"),
    // UI uses "on-track"; the database enum is "on_track"
    health: text(fd, "health")?.replace("-", "_"),
    accountManagerId: text(fd, "accountManagerId"),
    tags: String(fd.get("tags") ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    summary: clearable("summary"),
    contractValue:
      contractValue > 0 ? contractValue : client ? null : undefined,
    renewalDate: clearable("renewalDate"),
    // Create only; stored once createClient supports it. Edits happen in the Contacts tab.
    primaryContact:
      !client && (contact.name || contact.email) ? contact : undefined,
  };
};

/** Add/Edit Client drawer (§14.2) */
export const ClientFormDrawer = ({
  open,
  onOpenChange,
  client,
  onSave,
}: Props) => {
  const viewer = useViewer();
  const [pending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string>();
  const [name, setName] = useState(client?.name ?? "");
  const [industry, setIndustry] = useState(client?.industry ?? "");
  const [size, setSize] = useState(client?.size ?? "");
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const errors = {
    name: !name.trim() ? "Company name is required" : undefined,
    industry: !industry.trim() ? "Industry is required" : undefined,
    size: !size ? "Select a company size" : undefined,
    email: !emailOk(email) ? "Enter a valid email address" : undefined,
  };
  const invalid = Object.values(errors).some(Boolean);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ name: true, industry: true, size: true, email: true });
    if (invalid) return;
    const payload = toPayload(new FormData(e.currentTarget), client);
    setSubmitError(undefined);
    startTransition(async () => {
      const res = client
        ? await updateClientAction(client.id, payload)
        : await createClientAction(payload);
      if (res && "error" in res) {
        setSubmitError(res.error);
        return;
      }
      onSave?.();
      onOpenChange(false);
      notify.success(client ? "Client updated" : "Client created", {
        description: name,
      });
    });
  };

  // Real members arrive with the team DAL (B5); until then: you + the current manager
  const managerOptions: Person[] = [
    {
      id: viewer.user.id,
      name: `${viewer.user.name} (you)`,
      initials: viewer.user.initials,
    },
    ...(client?.accountManager && client.accountManager.id !== viewer.user.id
      ? [client.accountManager]
      : []),
  ];

  return (
    <SidePanel
      open={open}
      onOpenChange={onOpenChange}
      title={client ? `Edit ${client.name}` : "New client"}
      description={
        client
          ? undefined
          : "Add a client organization to start organizing projects and work."
      }
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <LoadingButton type="submit" form="client-form" loading={pending}>
            {client ? "Save changes" : "Create client"}
          </LoadingButton>
        </>
      }
    >
      <form id="client-form" onSubmit={onSubmit} noValidate>
        {submitError && (
          <p
            role="alert"
            className="mb-4 rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger"
          >
            {submitError}
          </p>
        )}
        <PanelSection title="Company">
          <Field
            label="Company name *"
            htmlFor="c-name"
            error={touched.name ? errors.name : undefined}
          >
            <Input
              id="c-name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              aria-invalid={touched.name && !!errors.name}
              placeholder="Harborview Insurance"
              className="h-9"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Website" htmlFor="c-web">
              <Input
                id="c-web"
                name="website"
                defaultValue={client?.website}
                placeholder="harborview.com"
                className="h-9"
              />
            </Field>
            <Field
              label="Industry *"
              htmlFor="c-ind"
              error={touched.industry ? errors.industry : undefined}
            >
              <Input
                id="c-ind"
                name="industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, industry: true }))}
                aria-invalid={touched.industry && !!errors.industry}
                placeholder="Insurance"
                className="h-9"
              />
            </Field>
            <Field
              label="Company size *"
              htmlFor="c-size"
              error={touched.size ? errors.size : undefined}
            >
              <NativeSelect
                id="c-size"
                name="size"
                value={size}
                onChange={(e) => {
                  setSize(e.target.value);
                  setTouched((t) => ({ ...t, size: true }));
                }}
                aria-invalid={touched.size && !!errors.size}
                className="h-9"
              >
                <NativeSelectOption value="">Select…</NativeSelectOption>
                {[
                  "1–50",
                  "50–200",
                  "200–500",
                  "500–1,000",
                  "1,000–5,000",
                  "5,000+",
                ].map((s) => (
                  <NativeSelectOption key={s} value={s}>
                    {s}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Phone" htmlFor="c-phone">
              <Input
                id="c-phone"
                name="phone"
                defaultValue={client?.phone}
                className="h-9"
              />
            </Field>
          </div>
          <Field label="Address" htmlFor="c-addr">
            <Input
              id="c-addr"
              name="address"
              defaultValue={client?.address}
              className="h-9"
            />
          </Field>
        </PanelSection>

        {!client && (
          <PanelSection title="Primary contact">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name" htmlFor="pc-name">
                <Input
                  id="pc-name"
                  name="contactName"
                  className="h-9"
                />
              </Field>
              <Field label="Title" htmlFor="pc-title">
                <Input
                  id="pc-title"
                  name="contactTitle"
                  className="h-9"
                />
              </Field>
              <Field
                label="Email"
                htmlFor="pc-email"
                error={touched.email ? errors.email : undefined}
              >
                <Input
                  id="pc-email"
                  name="contactEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  aria-invalid={touched.email && !!errors.email}
                  className="h-9"
                />
              </Field>
              <Field label="Phone" htmlFor="pc-phone">
                <Input
                  id="pc-phone"
                  name="contactPhone"
                  className="h-9"
                />
              </Field>
            </div>
          </PanelSection>
        )}

        <PanelSection title="Internal" description="Only visible to your team.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Account manager" htmlFor="c-am">
              <NativeSelect
                id="c-am"
                name="accountManagerId"
                defaultValue={
                  client ? (client.accountManager?.id ?? "") : viewer.user.id
                }
                className="h-9"
              >
                <NativeSelectOption value="">Unassigned</NativeSelectOption>
                {managerOptions.map((p) => (
                  <NativeSelectOption key={p.id} value={p.id}>
                    {p.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Status" htmlFor="c-status">
              <NativeSelect
                id="c-status"
                name="status"
                defaultValue={client?.status ?? "onboarding"}
                className="h-9"
              >
                <NativeSelectOption value="onboarding">
                  Onboarding
                </NativeSelectOption>
                <NativeSelectOption value="active">Active</NativeSelectOption>
                <NativeSelectOption value="paused">Paused</NativeSelectOption>
                <NativeSelectOption value="inactive">
                  Inactive
                </NativeSelectOption>
              </NativeSelect>
            </Field>
            <Field label="Relationship health" htmlFor="c-health">
              <NativeSelect
                id="c-health"
                name="health"
                defaultValue={client?.health ?? "on-track"}
                className="h-9"
              >
                <NativeSelectOption value="on-track">
                  On track
                </NativeSelectOption>
                <NativeSelectOption value="at-risk">At risk</NativeSelectOption>
                <NativeSelectOption value="off-track">
                  Off track
                </NativeSelectOption>
              </NativeSelect>
            </Field>
            <Field label="Tags" htmlFor="c-tags" hint="Comma separated">
              <Input
                id="c-tags"
                name="tags"
                defaultValue={client?.tags.join(", ")}
                className="h-9"
              />
            </Field>
          </div>
          <Field label="Summary" htmlFor="c-notes">
            <Textarea
              id="c-notes"
              name="summary"
              rows={3}
              defaultValue={client?.summary}
              placeholder="Context your team should know…"
            />
          </Field>
        </PanelSection>

        <PanelSection title="Commercial">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Contract value" htmlFor="c-val">
              <Input
                id="c-val"
                name="contractValue"
                inputMode="numeric"
                defaultValue={client?.contractValue}
                placeholder="$"
                className="h-9"
              />
            </Field>
            <Field label="Billing" htmlFor="c-bill">
              <NativeSelect
                id="c-bill"
                name="billing"
                defaultValue="retainer"
                className="h-9"
              >
                <NativeSelectOption value="retainer">
                  Retainer
                </NativeSelectOption>
                <NativeSelectOption value="fixed">Fixed fee</NativeSelectOption>
                <NativeSelectOption value="tm">
                  Time & materials
                </NativeSelectOption>
              </NativeSelect>
            </Field>
            <Field label="Renewal date" htmlFor="c-renew">
              <Input
                id="c-renew"
                name="renewalDate"
                type="date"
                defaultValue={client?.renewalDate?.slice(0, 10)}
                className="h-9"
              />
            </Field>
          </div>
        </PanelSection>
      </form>
    </SidePanel>
  );
};
