"use client";

import { useEffect, useState } from "react";
import { Download, ExternalLink, FileWarning, Loader2 } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/generalUIcomp/States";
import type { DocumentItem } from "@/types";
import { downloadDocumentFile, getDocumentUrl } from "./documentFile";

/** Kinds the browser can show itself; Word/Excel/other files are download-only */
const VIEWABLE = new Set<DocumentItem["kind"]>(["pdf", "image"]);

/**
 * Real-file preview for the live viewer. PDFs use the browser's own viewer (paging,
 * zoom, search, print); images render directly. The demo keeps the mock `DocumentPreview`.
 */
export const FilePreview = ({ doc }: { doc: DocumentItem }) => {
  const viewable = VIEWABLE.has(doc.kind) && doc.status !== "uploading";
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!viewable) return;
    let cancelled = false;
    getDocumentUrl(doc.id, true).then((u) => {
      if (cancelled) return;
      if (u) setUrl(u);
      else setFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [doc.id, viewable]);

  const toolbar = (
    <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2 text-xs">
      <span className="truncate font-medium text-heading">{doc.name}</span>
      <div className="flex shrink-0 gap-1">
        {viewable && (
          <Button
            size="xs"
            variant="ghost"
            disabled={!url}
            // The signed link lasts 60s: fetch a fresh one rather than reusing the preview's
            onClick={async () => {
              const u = await getDocumentUrl(doc.id, true);
              if (u) window.open(u, "_blank", "noopener");
            }}
          >
            <ExternalLink /> Open
          </Button>
        )}
        <Button size="xs" variant="outline" onClick={() => downloadDocumentFile(doc.id)}>
          <Download /> Download
        </Button>
      </div>
    </div>
  );

  let body: React.ReactNode;
  if (!viewable || failed) {
    body = (
      <EmptyState
        icon={FileWarning}
        title={failed ? "Preview unavailable" : "No preview for this file type"}
        description={
          failed
            ? "The file couldn't be loaded. Try downloading it instead."
            : "Download the file to open it in its own app."
        }
        action={
          <Button onClick={() => downloadDocumentFile(doc.id)}>
            <Download /> Download
          </Button>
        }
      />
    );
  } else if (!url) {
    body = (
      <div className="grid h-full place-items-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" aria-label="Loading preview" />
      </div>
    );
  } else if (doc.kind === "image") {
    body = (
      <div className="grid h-full place-items-center overflow-auto p-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- signed, short-lived URL; next/image would proxy it */}
        <img src={url} alt={doc.name} className="max-h-full max-w-full rounded-md object-contain" />
      </div>
    );
  } else {
    body = <iframe src={url} title={doc.name} className="size-full" />;
  }

  return (
    <div className="flex h-full min-h-[32rem] flex-col overflow-hidden rounded-lg bg-muted/50 ring-1 ring-border dark:bg-card/40">
      {toolbar}
      <div className="min-h-0 flex-1">{body}</div>
    </div>
  );
};
