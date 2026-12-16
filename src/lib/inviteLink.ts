"use client";

import { notify } from "@/lib/notify";

/**
 * Confirms an invitation after create/resend.
 * Emailed → simple confirmation. Email failed (`emailed: false`) → the invite still
 * exists, so fall back to copying the link for the admin to share by hand.
 */
export const announceInvite = async (
  res: { path: string; emailed?: boolean },
  email: string,
  title = "Invitation sent",
) => {
  if (res.emailed !== false) {
    notify.success(title, { description: `We emailed ${email} a link to join.` });
    return;
  }
  const url = `${window.location.origin}${res.path}`;
  try {
    await navigator.clipboard.writeText(url);
    notify.warning("Email didn't send. Link copied instead", {
      description: `Share it with ${email}: ${url}`,
      timeout: 10000,
    });
  } catch {
    notify.warning("Email didn't send. Share this link instead", {
      description: url,
      timeout: 10000,
    });
  }
};
