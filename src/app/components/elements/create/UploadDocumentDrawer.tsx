"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/app/components/ui/native-select";
import { Button } from "@/app/components/ui/button";
import { Switch } from "@/app/components/ui/switch";
import {
  Field,
  PanelSection,
  SidePanel,
} from "@/app/components/generalUIcomp/SidePanel";
import { UploadDropzone } from "@/app/components/elements/documents/UploadDropzone";
import {
  UploadQueue,
  useUploadQueue,
} from "@/app/components/elements/documents/UploadQueue";
import { useOrgOptions } from "@/context/orgOptionsContext";

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  clientId?: string;
  projectId?: string;
  /** Files picked before the drawer opened; they upload as soon as a project is chosen */
  files?: File[];
};

/** Upload workflow drawer (§17.2). Files go to the chosen project; its client is implied. */
export const UploadDocumentDrawer = ({
  open,
  onOpenChange,
  projectId,
  files,
}: Props) => {
  const { projects } = useOrgOptions();
  const [project, setProject] = useState(projectId ?? "");
  const [clientVisible, setClientVisible] = useState(false);
  const target = useMemo(
    () => ({ projectId: project, clientVisible }),
    [project, clientVisible],
  );
  const { items, add, cancel, retry } = useUploadQueue(target);
  const busy = items.some((i) => i.failedAt === undefined && i.stage < 2);

  // Pre-picked files wait for a project, then go into the queue once (the ref stops a second
  // run, e.g. React's dev double effect, from uploading them twice)
  const [pending, setPending] = useState(files ?? []);
  const queued = useRef(false);
  // The drawer stays mounted between opens, so take each new batch of picked files as it arrives
  useEffect(() => {
    if (!files?.length) return;
    queued.current = false;
    setPending(files);
  }, [files]);
  useEffect(() => {
    if (!project || !pending.length || queued.current) return;
    queued.current = true;
    add(pending);
    setPending([]);
  }, [project, pending, add]);

  return (
    <SidePanel
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title="Upload documents"
      description="Files are stored privately and attached to a project."
      footer={
        <Button onClick={() => onOpenChange(false)} disabled={busy}>
          {busy ? "Uploading…" : items.length ? "Done" : "Close"}
        </Button>
      }
    >
      <PanelSection title="Where">
        <Field label="Project" htmlFor="u-project">
          <NativeSelect
            id="u-project"
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="h-9"
          >
            <NativeSelectOption value="" disabled>
              {projects.length ? "Choose a project" : "No projects yet"}
            </NativeSelectOption>
            {projects.map((p) => (
              <NativeSelectOption key={p.id} value={p.id}>
                {p.name} · {p.clientName}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <label className="flex items-center justify-between gap-4 rounded-lg bg-muted/50 px-3 py-2.5">
          <span className="text-sm">Visible to client collaborators</span>
          <Switch
            aria-label="Visible to client collaborators"
            checked={clientVisible}
            onCheckedChange={setClientVisible}
          />
        </label>
      </PanelSection>
      <PanelSection title="Files">
        {pending.length > 0 && (
          <p className="rounded-lg bg-primary/8 px-3 py-2 text-sm text-foreground ring-1 ring-primary/15">
            {pending.length === 1 ? `“${pending[0].name}” is` : `${pending.length} files are`} ready. Choose a project above to upload.
          </p>
        )}
        <UploadDropzone
          onFiles={add}
          disabled={!project}
          disabledHint="Choose a project above to start uploading"
        />
        {items.length > 0 && (
          <UploadQueue items={items} onCancel={cancel} onRetry={retry} />
        )}
      </PanelSection>
    </SidePanel>
  );
};
