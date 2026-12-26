"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "@/app/components/shell/AppLink";
import { AnimatePresence, motion } from "motion/react";
import { FileText, RotateCw, X } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ProgressBar } from "@/app/components/generalUIcomp/ProgressBar";
import { StepProgress, type Step } from "@/app/components/loaders/StepProgress";
import { completeUploadAction, requestUploadAction } from "@/app/components/demo/actions";
import { validateDocument } from "@/lib/upload-validation";
import { cn } from "@/lib/utils";

/** Real pipeline today. AI stages (extract / index) slot in before "Ready" in C5. */
const STAGES = ["Upload", "Verify", "Ready"];
const VERIFY = 1;
const READY = STAGES.length - 1;

export type UploadItem = {
  id: string;
  name: string;
  size: number;
  progress: number;
  /** index into STAGES; 0 = uploading */
  stage: number;
  failedAt?: number;
  error?: string;
};

export type UploadTarget = { projectId: string; clientVisible: boolean };

const fmtSize = (b: number) =>
  b > 1e6
    ? `${(b / 1e6).toFixed(1)} MB`
    : `${Math.max(1, Math.round(b / 1e3))} KB`;

class Aborted extends Error {}

/** PUT straight to R2 with the presigned URL. XHR (not fetch) because fetch has no upload progress. */
const putFile = (
  url: string,
  file: File,
  onProgress: (pct: number) => void,
  register: (xhr: XMLHttpRequest) => void,
) =>
  new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    register(xhr);
    xhr.open("PUT", url);
    // Must match the ContentType the URL was signed with, or R2 rejects the signature
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress((e.loaded / e.total) * 100);
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Storage rejected the file (${xhr.status})`));
    xhr.onerror = () => reject(new Error("Network error while uploading"));
    xhr.onabort = () => reject(new Aborted());
    xhr.send(file);
  });

/**
 * Upload queue: request a signed URL → PUT to R2 with progress → server verifies
 * the stored object (HEAD) and marks the document ready.
 */
export function useUploadQueue(target: UploadTarget) {
  const router = useRouter();
  const [items, setItems] = useState<UploadItem[]>([]);
  const files = useRef(new Map<string, File>());
  const xhrs = useRef(new Map<string, XMLHttpRequest>());
  const targetRef = useRef(target);
  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  // Abort anything still in flight if the drawer/page unmounts
  useEffect(() => {
    const live = xhrs.current;
    return () => live.forEach((x) => x.abort());
  }, []);

  const patch = (id: string, p: Partial<UploadItem>) =>
    setItems((l) => l.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const run = useCallback(
    async (id: string) => {
      const file = files.current.get(id);
      if (!file) return;
      const fail = (stage: number, error: string) => {
        // Cancelled items are already gone from the list; don't resurrect them
        if (files.current.has(id)) patch(id, { failedAt: stage, error });
      };

      const { projectId, clientVisible } = targetRef.current;
      if (!projectId) return fail(0, "Choose a project first");
      const check = validateDocument(file.type, file.size);
      if (!check.valid) return fail(0, check.error ?? "This file can't be uploaded");

      let documentId: string | undefined;
      try {
        const req = await requestUploadAction({
          fileName: file.name,
          projectId,
          clientVisible,
          indexed: false, // the indexing job sets this once chunks are saved
          contentType: file.type,
          size: file.size,
        });
        if (!req || "error" in req) return fail(0, req?.error ?? "Couldn't start the upload");
        documentId = req.documentId;

        await putFile(
          req.url,
          file,
          (progress) => patch(id, { progress }),
          (xhr) => xhrs.current.set(id, xhr),
        );
        xhrs.current.delete(id);
        patch(id, { progress: 100, stage: VERIFY });

        const done = await completeUploadAction(documentId);
        if (!done || "error" in done) return fail(VERIFY, done?.error ?? "Couldn't verify the file");
        patch(id, { stage: READY });
        router.refresh();
      } catch (e) {
        xhrs.current.delete(id);
        // The row exists but the object doesn't: completeUpload HEADs, finds nothing and removes the row
        if (documentId) void completeUploadAction(documentId).catch(() => {});
        if (e instanceof Aborted) return;
        fail(0, e instanceof Error ? e.message : "Upload failed");
      }
    },
    [router],
  );

  const add = useCallback(
    (list: File[]) => {
      const fresh = list.map((f) => {
        const id = crypto.randomUUID();
        files.current.set(id, f);
        return { id, name: f.name, size: f.size, progress: 0, stage: 0 };
      });
      setItems((l) => [...fresh, ...l]);
      fresh.forEach((it) => void run(it.id));
    },
    [run],
  );

  const cancel = useCallback((id: string) => {
    files.current.delete(id);
    xhrs.current.get(id)?.abort();
    setItems((l) => l.filter((i) => i.id !== id));
  }, []);

  const retry = useCallback(
    (id: string) => {
      patch(id, { failedAt: undefined, error: undefined, stage: 0, progress: 0 });
      void run(id);
    },
    [run],
  );

  return { items, add, cancel, retry };
}

const stepsFor = (it: UploadItem): Step[] =>
  STAGES.map((label, i) => ({
    label,
    state:
      it.failedAt === i
        ? "failed"
        : i < it.stage || (i === READY && it.stage === i)
          ? "done"
          : i === it.stage
            ? "active"
            : "pending",
  }));

export const UploadQueue = ({
  items,
  onCancel,
  onRetry,
}: {
  items: UploadItem[];
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
}) => (
  <ul className="space-y-2" aria-label="Upload queue">
    <AnimatePresence initial={false}>
      {items.map((it) => {
        const failed = it.failedAt !== undefined;
        const uploading = it.stage === 0 && !failed;
        return (
          <motion.li
            key={it.id}
            layout
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "rounded-lg bg-muted/40 p-3 ring-1 ring-border",
              failed && "bg-danger/5 ring-danger/30",
            )}
          >
            <div className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-card text-primary-blue ring-1 ring-border dark:text-info">
                <FileText className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-heading">{it.name}</p>
                <p className="text-xs text-muted-foreground" aria-live="polite">
                  {fmtSize(it.size)} ·{" "}
                  {failed ? (
                    <span className="text-danger">{it.error ?? "Upload failed"}</span>
                  ) : uploading ? (
                    `Uploading ${Math.round(it.progress)}%`
                  ) : it.stage >= READY ? (
                    "Uploaded"
                  ) : (
                    "Verifying file…"
                  )}
                </p>
              </div>
              {uploading && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onCancel(it.id)}
                  aria-label={`Cancel upload of ${it.name}`}
                >
                  <X />
                </Button>
              )}
              {failed && (
                <>
                  <Button variant="outline" size="sm" onClick={() => onRetry(it.id)}>
                    <RotateCw /> Retry
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onCancel(it.id)}
                    aria-label={`Dismiss ${it.name}`}
                  >
                    <X />
                  </Button>
                </>
              )}
            </div>
            <div className="mt-2.5 pl-11">
              {uploading ? (
                <ProgressBar
                  value={Math.round(it.progress)}
                  showValue={false}
                  label={`Upload progress for ${it.name}`}
                />
              ) : (
                <StepProgress steps={stepsFor(it)} orientation="horizontal" />
              )}
            </div>
          </motion.li>
        );
      })}
    </AnimatePresence>
  </ul>
);
