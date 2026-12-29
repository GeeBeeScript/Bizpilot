"use client";

import { useState, useTransition } from "react";
import { useRouter } from "@/app/components/shell/AppLink";
import { Input } from "@/app/components/ui/input";
import { Button } from "@/app/components/ui/button";
import {
  Field,
  PanelSection,
  SidePanel,
} from "@/app/components/generalUIcomp/SidePanel";
import { LoadingButton } from "@/app/components/generalUIcomp/LoadingButton";
import { notify } from "@/lib/notify";
import { getInitials } from "@/lib/utilitymethods";
import {
  createContactAction,
  updateContactAction,
} from "@/app/components/demo/actions";
import type { Contact } from "@/types";

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  clientId: string;
  company: string;
  /** Edit mode when provided */
  contact?: Contact;
};

const emailOk = (v: string) => /^\S+@\S+\.\S+$/.test(v);

/** Add/Edit a client contact (§14.3 Contacts tab) */
export const ContactFormDrawer = ({
  open,
  onOpenChange,
  clientId,
  company,
  contact,
}: Props) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string>();
  const [values, setValues] = useState({
    name: contact?.name ?? "",
    title: contact?.title ?? "",
    email: contact?.email ?? "",
    phone: contact?.phone ?? "",
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const errors = {
    name: !values.name.trim() ? "Name is required" : undefined,
    title: !values.title.trim() ? "Title is required" : undefined,
    email: !emailOk(values.email.trim())
      ? "Enter a valid email address"
      : undefined,
  };
  const invalid = Object.values(errors).some(Boolean);

  const field = (key: keyof typeof values) => ({
    id: `ct-${key}`,
    name: key,
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [key]: true })),
    "aria-invalid": touched[key] && !!errors[key as keyof typeof errors],
    className: "h-9",
  });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ name: true, title: true, email: true });
    if (invalid) return;
    const payload = {
      name: values.name.trim(),
      initials: getInitials(values.name),
      title: values.title.trim(),
      email: values.email.trim(),
      phone: values.phone.trim() || undefined,
    };
    setSubmitError(undefined);
    startTransition(async () => {
      const res = contact
        ? await updateContactAction(contact.id, clientId, payload)
        : await createContactAction({
            ...payload,
            clientId,
            isCollaborator: false,
          });
      if (res && "error" in res) {
        setSubmitError(res.error);
        return;
      }
      onOpenChange(false);
      notify.success(contact ? "Contact updated" : "Contact added", {
        description: payload.name,
      });
      router.refresh();
    });
  };

  return (
    <SidePanel
      open={open}
      onOpenChange={(o) => !pending && onOpenChange(o)}
      title={contact ? `Edit ${contact.name}` : "Add contact"}
      description={contact ? undefined : `Add a person from ${company}.`}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <LoadingButton type="submit" form="contact-form" loading={pending}>
            {contact ? "Save changes" : "Add contact"}
          </LoadingButton>
        </>
      }
    >
      <form id="contact-form" onSubmit={onSubmit} noValidate>
        {submitError && (
          <p
            role="alert"
            className="mb-4 rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger"
          >
            {submitError}
          </p>
        )}
        <PanelSection title="Contact">
          <Field
            label="Full name *"
            htmlFor="ct-name"
            error={touched.name ? errors.name : undefined}
          >
            <Input {...field("name")} placeholder="Michael Brennan" />
          </Field>
          <Field
            label="Title *"
            htmlFor="ct-title"
            error={touched.title ? errors.title : undefined}
          >
            <Input {...field("title")} placeholder="Product Owner" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Email *"
              htmlFor="ct-email"
              error={touched.email ? errors.email : undefined}
            >
              <Input {...field("email")} type="email" />
            </Field>
            <Field label="Phone" htmlFor="ct-phone">
              <Input {...field("phone")} type="tel" />
            </Field>
          </div>
        </PanelSection>
      </form>
    </SidePanel>
  );
};
