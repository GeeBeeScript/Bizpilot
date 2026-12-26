"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProductBase } from "@/app/components/shell/AppLink";
import type { DocumentItem } from "@/types";

const BUSY = new Set<DocumentItem["status"]>(["uploading", "processing", "indexing"]);
const EVERY_MS = 4000;

/**
 * Indexing runs in a background job, so the page doesn't know when it finishes.
 * While any listed document is still busy, re-fetch the server data every few
 * seconds; stop as soon as none are. The demo uses fixed data, so it never polls.
 */
export function useRefreshWhileProcessing(documents: DocumentItem[]) {
  const router = useRouter();
  const live = useProductBase() === "";
  const busy = live && documents.some((d) => BUSY.has(d.status));

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => {
      // Skip while the tab is hidden; the next visible tick catches up
      if (document.visibilityState === "visible") router.refresh();
    }, EVERY_MS);
    return () => clearInterval(t);
  }, [busy, router]);
}
