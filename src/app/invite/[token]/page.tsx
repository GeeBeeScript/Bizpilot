import InviteLandingComp, { type InvitePermission } from "@/app/components/pagecomponents/InviteLandingComp";
import { rolePermissions } from "@/lib/mock/organization";
import { expiresLabel } from "@/lib/date";
import { getInviteByToken } from "@/server/dal/team";
import { auth } from "../../../../auth";

export const metadata = { title: "You're invited" };

/** Team invitation links land here: /invite/<token>. Client/contact invites arrive with the portal (C6). */
const InvitePage = async ({ params }: PageProps<"/invite/[token]">) => {
  const { token } = await params;
  const [invite, session] = await Promise.all([getInviteByToken(token), auth()]);

  const permissions: InvitePermission[] | undefined =
    invite?.kind === "team" && invite.role
      ? rolePermissions.map((p) => ({ label: p.feature, allowed: p[invite.role!] }))
      : undefined;

  return (
    <InviteLandingComp
      invite={invite ?? undefined}
      token={token}
      expires={invite ? expiresLabel(invite.expiresAt) : undefined}
      permissions={permissions}
      viewerEmail={session?.user?.email ?? undefined}
    />
  );
};

export default InvitePage;
