import type { Metadata } from "next";

export const SITE_NAME = "Managely";
export const SITE_DESCRIPTION =
  "Clients, projects, documents and automations in one workspace, with an AI assistant that answers from your own records and asks before it acts.";

/**
 * Link-preview metadata for one public page: its own title, description and URL in the
 * <title>, Open Graph (WhatsApp, LinkedIn, Slack, iMessage…) and X cards, plus a canonical link.
 *
 * A page's `openGraph` / `twitter` replace the root layout's rather than merging with them, and
 * that also drops the image from app/opengraph-image.tsx, so the shared fields and the image
 * are repeated here.
 */
const IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "Managely: run your client work from one place", type: "image/png" };

export const pageMeta = ({
  title,
  description = SITE_DESCRIPTION,
  path,
  absoluteTitle,
  shareTitle: shareTitleOverride,
}: {
  /** Short page title; the tab shows "<title> · Managely" */
  title: string;
  description?: string;
  /** Path on the site, e.g. "/pricing" */
  path: string;
  /** Use this exact tab title instead of the template (the home page) */
  absoluteTitle?: boolean;
  /** Title for link previews when it should differ from "<title> · Managely" */
  shareTitle?: string;
}): Metadata => {
  const shareTitle = shareTitleOverride ?? (absoluteTitle ? title : `${title} · ${SITE_NAME}`);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: path,
      title: shareTitle,
      description,
      images: [IMAGE],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [IMAGE] },
  };
};
