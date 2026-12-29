import { Hr, Link, Section, Text } from "react-email";
import { EmailButton, EmailLayout } from "./EmailLayout";

interface InviteEmailProps {
  orgName: string;
  inviterName: string;
  role: string;
  message?: string;
  url: string;
  /** ISO date string */
  expiresAt: string;
}

const ROLE_COPY: Record<string, { label: string; desc: string }> = {
  owner: { label: "Owner", desc: "Full control of the workspace, billing and members." },
  admin: { label: "Admin", desc: "Manage members, billing and all workspace data." },
  manager: { label: "Manager", desc: "Run the clients and projects you're assigned to." },
  member: { label: "Member", desc: "Work on your assigned projects and tasks." },
};

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

export const InviteEmail = ({ payload }: { payload: InviteEmailProps }) => {
  const { orgName, inviterName, role, message, url, expiresAt } = payload;
  const r = ROLE_COPY[role] ?? { label: role, desc: "" };
  const article = /^[aeiou]/i.test(r.label) ? "an" : "a";

  return (
    <EmailLayout
      preview={`${inviterName} invited you to join ${orgName} on Managely`}
      footer={`This invitation was sent to you by ${inviterName} at ${orgName}. If you weren't expecting it, you can ignore this email. Nothing happens until you accept.`}
      eyebrow="Workspace invitation"
      title={<>Join {orgName} on Managely</>}
      tone="gold"
    >
      <Text className="m-0 text-[15px] leading-[24px] text-ink">
        <strong>{inviterName}</strong> has invited you to collaborate in the <strong>{orgName}</strong> workspace as {article}{" "}
        <strong>{r.label}</strong>.
      </Text>

      {message && (
        <Section className="mt-6 rounded-[10px] border-0 border-l-[3px] border-solid border-primary-gold bg-porcelain px-5 py-4">
          <Text className="m-0 text-[14px] italic leading-[22px] text-ink">&ldquo;{message}&rdquo;</Text>
          <Text className="mb-0 mt-2 text-[13px] leading-[20px] text-slate">{inviterName}</Text>
        </Section>
      )}

      <Section className="mt-6 rounded-[10px] bg-accent px-5 py-4">
        <Text className="m-0 text-[13px] font-semibold leading-[20px] text-deep-sapphire">Your role: {r.label}</Text>
        {r.desc && <Text className="mb-0 mt-1 text-[13px] leading-[20px] text-slate">{r.desc}</Text>}
      </Section>

      <EmailButton href={url}>Accept invitation</EmailButton>
      <Text className="mb-0 mt-4 text-[13px] leading-[20px] text-slate">
        This invitation expires on <strong className="text-ink">{formatDate(expiresAt)}</strong> and works only for this email address.
      </Text>

      <Hr className="my-7 border-silver-slate" />
      <Text className="m-0 text-[12px] leading-[18px] text-subtle">
        Button not working? Paste this link into your browser:
      </Text>
      <Link href={url} className="break-all text-[12px] leading-[18px] text-primary-blue underline">
        {url}
      </Link>
    </EmailLayout>
  );
};

InviteEmail.PreviewProps = {
  payload: {
    orgName: "The Cornucopia",
    inviterName: "Priya Nair",
    role: "manager",
    message: "Excited to have you on the Harborview account. Your first project is ready for you.",
    url: "https://managely.online/invite/sample-token",
    expiresAt: new Date(Date.now() + 7 * 864e5).toISOString(),
  },
};

export default InviteEmail;
