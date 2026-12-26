"use client";

import { downloadDocumentAction } from "@/actions/document-actions";
import { notify } from "@/lib/notify";

/**
 * Signed R2 links expire after 60s, so they're fetched on click (or on mount for the
 * preview), never stored in page data. `inline` asks R2 to display rather than save.
 */
export async function getDocumentUrl(id: string, inline: boolean) {
  const res = await downloadDocumentAction(id, inline);
  if (!res || "error" in res) {
    notify.error(res?.error ?? "Couldn't open the file");
    return null;
  }
  return res.url;
}

export async function downloadDocumentFile(id: string) {
  const url = await getDocumentUrl(id, false);
  // "attachment" disposition: the browser saves it and stays on the page
  if (url) window.location.assign(url);
}
